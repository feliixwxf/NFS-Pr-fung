import vinext from "vinext";
import { defineConfig } from "vite";
import { readFile, readdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import hostingConfig from "./.openai/hosting.json";
import { sites } from "./build/sites-vite-plugin";

const SITE_CREATOR_PLACEHOLDER_DATABASE_ID =
  "00000000-0000-4000-8000-000000000000";

const { d1, r2 } = hostingConfig;

// macOS Seatbelt blocks FSEvents, so Codex previews need polling for HMR.
const isCodexSeatbeltSandbox = process.env.CODEX_SANDBOX === "seatbelt";

const localBindingConfig = {
  main: "./worker/index.ts",
  compatibility_flags: ["nodejs_compat"],
  d1_databases: d1
    ? [
        {
          binding: d1,
          database_name: "site-creator-d1",
          database_id: SITE_CREATOR_PLACEHOLDER_DATABASE_ID,
        },
      ]
    : [],
  r2_buckets: r2
    ? [
        {
          binding: r2,
          bucket_name: "site-creator-r2",
        },
      ]
    : [],
};

export default defineConfig(async () => {
  // Keep Wrangler and Miniflare state project-local. These are non-secret tool
  // settings; application environment belongs in ignored `.env*` files.
  process.env.WRANGLER_WRITE_LOGS ??= "false";
  process.env.WRANGLER_LOG_PATH ??= ".wrangler/logs";
  process.env.MINIFLARE_REGISTRY_PATH ??= ".wrangler/registry";

  // Wrangler snapshots its log path while the Cloudflare plugin is imported.
  const { cloudflare } = await import("@cloudflare/vite-plugin");

  return {
    server: {
      fs: { deny: [".env", ".env.*", "*.{crt,pem}", "**/.git/**", "**/.private-medication-data/**"] },
      ...(isCodexSeatbeltSandbox ? { watch: { useFsEvents: false, usePolling: true } } : {}),
    },
    plugins: [
      {
        name: "local-medication-packages",
        apply: "serve",
        configureServer(server) {
          server.middlewares.use("/api/local-pax-assets", async (req, res) => {
            const loopback = /^(?:localhost|127\.0\.0\.1|\[::1\])(?::\d+)?$/i;
            const site = req.headers["sec-fetch-site"];
            res.setHeader("X-Content-Type-Options", "nosniff");
            if (req.method !== "GET" || !loopback.test(req.headers.host ?? "") ||
              !["127.0.0.1", "::1", "::ffff:127.0.0.1"].includes(req.socket.remoteAddress ?? "") ||
              (site && site !== "same-origin" && site !== "none")) {
              res.statusCode = 404; res.end(); return;
            }
            const dir = join(server.config.root, ".private-medication-data", "pax-assets");
            const valid = (file: string) => /^[a-z0-9][a-z0-9-]*\.png$/.test(file);
            try {
              const file = new URL(req.url ?? "/", "http://localhost").searchParams.get("file");
              if (!file) {
                const files = (await readdir(dir)).filter(valid).sort();
                res.setHeader("Cache-Control", "no-store");
                res.setHeader("Content-Type", "application/json");
                res.end(JSON.stringify(files));
              } else if (valid(file)) {
                const image = await readFile(join(dir, file));
                res.setHeader("Cache-Control", "private, max-age=3600");
                res.setHeader("Content-Type", "image/png");
                res.end(image);
              } else { res.statusCode = 404; res.end(); }
            } catch { res.statusCode = 404; res.end(); }
          });
          server.middlewares.use("/api/local-medication-standard", async (req, res) => {
            res.setHeader("Cache-Control", "no-store");
            const host = req.headers.host ?? "";
            const isLoopback = /^(?:localhost|127\.0\.0\.1|\[::1\])(?::\d+)?$/i.test(host)
              && ["127.0.0.1", "::1", "::ffff:127.0.0.1"].some(address => address === req.socket.remoteAddress);
            if (!isLoopback || req.method !== "PUT" || req.headers.origin !== `http://${host}`
              || !req.headers["content-type"]?.startsWith("application/json")) {
              res.statusCode = 404;
              res.end();
              return;
            }
            try {
              let raw = "";
              for await (const chunk of req) {
                raw += chunk.toString();
                if (Buffer.byteLength(raw) > 524288) { res.statusCode = 413; res.end(); return; }
              }
              const layout = JSON.parse(raw);
              if (!layout || typeof layout !== "object" || Array.isArray(layout) || Object.entries(layout).some(([slot, record]) =>
                !/^(?:(?:lid|base|middle)-[1-4]-\d\d|pocket-[1-4])$/.test(slot) ||
                !record || typeof record !== "object" || typeof (record as {name?: unknown}).name !== "string")) {
                res.statusCode = 400;
                res.end();
                return;
              }
              await writeFile(join(server.config.root, "app", "medication-bag-standard.json"), JSON.stringify(layout, null, 2) + "\n");
              res.statusCode = 204;
              res.end();
            } catch {
              res.statusCode = 400;
              res.end();
            }
          });
          server.middlewares.use("/api/local-medication-packages", async (req, res) => {
            res.setHeader("Cache-Control", "private, no-store, max-age=0");
            res.setHeader("X-Content-Type-Options", "nosniff");
            const loopback = /^(?:localhost|127\.0\.0\.1|\[::1\])(?::\d+)?$/i;
            const peer = req.socket.remoteAddress;
            const site = req.headers["sec-fetch-site"];
            if (req.method !== "GET" || !loopback.test(req.headers.host ?? "") ||
              !["127.0.0.1", "::1", "::ffff:127.0.0.1"].some(address => address === peer) ||
              (site && site !== "same-origin" && site !== "none")) {
              res.statusCode = 404;
              res.end();
              return;
            }
            try {
              const raw = await readFile(join(server.config.root, ".private-medication-data", "packages.json"), "utf8");
              res.setHeader("Content-Type", "application/json; charset=utf-8");
              res.end(raw);
            } catch {
              res.statusCode = 404;
              res.end();
            }
          });
        },
      },
      vinext(),
      sites(),
      cloudflare({
        viteEnvironment: { name: "rsc", childEnvironments: ["ssr"] },
        config: localBindingConfig,
      }),
    ],
  };
});
