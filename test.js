import assert from "node:assert/strict";
import { scoreHook } from "./score-hook.mjs";
import { inspectX402Challenge } from "./x402-challenge.mjs";

// Unit-test request construction and response validation without network.
const originalFetch = globalThis.fetch;

try {
  let seenUrl;
  globalThis.fetch = async (url) => {
    seenUrl = new URL(url);
    return new Response(
      JSON.stringify({
        score: 2.12,
        verdict: "strong",
        engine: "test",
        latencyMs: 1,
      }),
      { status: 200, headers: { "content-type": "application/json" } }
    );
  };

  const result = await scoreHook("Stop buying bitter matcha", "Matcha kit");
  assert.equal(seenUrl.pathname, "/api/v1/score-hook");
  assert.equal(seenUrl.searchParams.get("hook"), "Stop buying bitter matcha");
  assert.equal(seenUrl.searchParams.get("product"), "Matcha kit");
  assert.equal(result.score, 2.12);
  assert.equal(result.verdict, "strong");

  await assert.rejects(() => scoreHook(""), /non-empty string/);

  globalThis.fetch = async () =>
    new Response(JSON.stringify({ error: "Payment Required" }), {
      status: 402,
      headers: { "payment-required": "test", "content-type": "application/json" },
    });

  const challenge = await inspectX402Challenge("test hook");
  assert.equal(challenge.httpStatus, 402);
  assert.equal(challenge.paymentRequiredHeaderPresent, true);
  assert.equal(challenge.body.error, "Payment Required");

  console.log("tests passed");
} finally {
  globalThis.fetch = originalFetch;
}
