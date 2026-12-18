import { getSupabaseClient } from "./supabaseClient";

// Separate keys avoid overwriting unrelated answers saved on another device.
const prefix = "written:sozialstaat:schneider:v1:";
export const MAX_SOZIALSTAAT_ANSWER = 5000;
const questionCount = 12;

export async function loadSozialstaatAnswers(userId: string): Promise<Record<number, string>> {
  const client = getSupabaseClient();
  if (!client) throw new Error("Lernkonto nicht verfügbar.");
  const { data, error } = await client.from("learning_mc_sessions").select("session_key,payload")
    .eq("user_id", userId).like("session_key", prefix + "%");
  if (error) throw error;
  const answers: Record<number, string> = {};
  for (const row of data ?? []) {
    const index = Number(row.session_key.slice(prefix.length));
    if (Number.isInteger(index) && index >= 0 && index < questionCount && row.session_key === prefix + index
        && typeof row.payload?.answer === "string") answers[index] = row.payload.answer.slice(0, MAX_SOZIALSTAAT_ANSWER);
  }
  return answers;
}

export async function saveSozialstaatAnswers(userId: string, changes: Record<number, string>) {
  const client = getSupabaseClient();
  if (!client) throw new Error("Lernkonto nicht verfügbar.");
  const updated_at = new Date().toISOString();
  const rows = Object.entries(changes).map(([index, answer]) => ({
    user_id: userId, session_key: prefix + index, payload: { answer }, updated_at,
  }));
  if (!rows.length) return;
  const { error } = await client.from("learning_mc_sessions").upsert(rows, { onConflict: "user_id,session_key" });
  if (error) throw error;
}
