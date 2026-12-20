import type { ApiCode } from "@/lib/schemas";

export type SubmitCode = ApiCode | "network";

/** Resolves to "ok" only when the server confirms that the record was stored. */
export async function submit(path: string, body: unknown): Promise<SubmitCode> {
  try {
    const response = await fetch(path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const result = (await response.json()) as { ok?: boolean; code?: ApiCode };
    if (response.ok && result.ok === true) return "ok";
    return result.code && result.code !== "ok" ? result.code : "storage_failed";
  } catch {
    return "network";
  }
}
