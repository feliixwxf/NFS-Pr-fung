const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { runInNewContext } = require("node:vm");
const test = require("node:test");

test("PAX assets resolve original PNG names by stable ID with a safe fallback", () => {
  const window = {};
  runInNewContext(readFileSync("public/pax-xl/src/assets.js", "utf8"), { window });
  const assets = window.PAX_ASSETS;
  assets.register({ "test-ampoule": "01 Ampulle.png", "test-accessory": "17 Zubehör.png", invalid: "../private.png" });
  assert.equal(assets.url({ assetId: "test-ampoule" }), "./assets/01%20Ampulle.png");
  assert.equal(assets.url({ assetId: "test-accessory" }), "./assets/17%20Zubeh%C3%B6r.png");
  assert.equal(assets.url({ assetId: "invalid" }), "");
  assert.equal(assets.photo({ name: "no original" }), null);
});

test("PNG neck goes up for left, right and upside-down originals",()=>{
  const window={};
  const document={createElement:()=>({getContext(){return {
    drawImage(image){this.image=image;},
    getImageData(_x,_y,w,h){
      const data=new Uint8ClampedArray(w*h*4);
      for(let y=0;y<h;y++)for(let x=0;x<w;x++){
        const horizontal=w>h, axis=horizontal?x:y, across=horizontal?y:x;
        const slender=this.image.side==="start"?axis<35:axis>65;
        if(Math.abs(across-16)<(slender?5:12))data[(y*w+x)*4+3]=255;
      }
      return {data};
    }
  };}})};
  runInNewContext(readFileSync("public/pax-xl/src/assets.js","utf8"),{window,document});
  const rotate=window.PAX_ASSETS.uprightRotation;
  assert.equal(rotate({naturalWidth:100,naturalHeight:32,side:"start"}),Math.PI/2);
  assert.equal(rotate({naturalWidth:100,naturalHeight:32,side:"end"}),-Math.PI/2);
  assert.equal(rotate({naturalWidth:32,naturalHeight:100,side:"end"}),Math.PI);
});

test("scene and drag use public previews; details and failed previews use originals", () => {
  const window = {};
  const document = { createElement: () => ({ addEventListener(name, fn) { this[name] = fn; } }) };
  runInNewContext(readFileSync("public/pax-xl/src/assets.js", "utf8"), { window, document });
  for (const manifest of ["manifest.js", "preview/manifest.js"])
    runInNewContext(readFileSync("public/pax-xl/assets/" + manifest, "utf8"), { window });
  const assets = window.PAX_ASSETS;
  const preview = assets.photo({ assetId: "histakut-4mg-4ml.png" }, "pax-scene-photo");
  assert.equal(preview.src, "./assets/preview/histakut-4mg-4ml.png");
  preview.error();
  assert.equal(preview.src, "./assets/histakut-4mg-4ml.png");
  for (const file of assets.publicFiles()) {
    const record = { assetId: file };
    const original = readFileSync("public/pax-xl/assets/" + file);
    const small = readFileSync("public/pax-xl/assets/preview/" + file);
    assert(Math.max(small.readUInt32BE(16), small.readUInt32BE(20)) <= 640);
    assert(small.length < original.length, file);
    assert.equal(assets.photo(record, "pax-original-photo").src, "./assets/" + file);
    assert.equal(assets.photo(record, "pax-drag-photo").src, "./assets/preview/" + file);
  }
});
