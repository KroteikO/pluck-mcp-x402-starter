#!/usr/bin/env node
/**
 * Score one 3-second TikTok Shop hook with Pluck.
 *
 * Free live previews are limited per day. No API key or signup is required
 * for a small number of calls; paid production calls use /api/x402/* + x402
 * or a Pluck Pro key. See https://plucklive.com/agents
 *
 * Usage:
 *   node score-hook.mjs "Your hook text" "Optional product name"
 */

const PLUCK_ORIGIN = process.env.PLUCK_ORIGIN ?? "https://plucklive.com";
const PREVIEW_ENDPOINT = `${PLUCK_ORIGIN}/api/v1/score-hook`;

export async function scoreHook(hook, product = "") {
  if (!hook || typeof hook !== "string") {
    throw new Error("hook must be a non-empty string");
  }

  const url = new URL(PREVIEW_ENDPOINT);
  url.searchParams.set("hook", hook);
  if (product) url.searchParams.set("product", product);

  const response = await fetch(url, {
    headers: { accept: "application/json" },
  });

  const body = await response.text();
  if (!response.ok) {
    // 402 means the free daily preview is exhausted or payment is required.
    // For paid production calls, switch to /api/x402/score-hook + x402
    // payment (Base USDC / Tempo MPP) or an x-pluck-key header.
    throw new Error(
      `Pluck returned HTTP ${response.status}: ${body.slice(0, 500)}`
    );
  }

  let data;
  try {
    data = JSON.parse(body);
  } catch {
    throw new Error(`Pluck returned non-JSON output: ${body.slice(0, 500)}`);
  }

  return data;
}

const isCli = import.meta.url === `file://${process.argv[1]}`;
if (isCli) {
  const hook = process.argv[2];
  const product = process.argv[3] ?? "";

  if (!hook) {
    console.error('Usage: node score-hook.mjs "Your hook text" "Optional product"');
    process.exit(2);
  }

  try {
    const result = await scoreHook(hook, product);
    console.log(JSON.stringify(result, null, 2));
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    process.exit(1);
  }
}
