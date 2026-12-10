#!/usr/bin/env node
/**
 * Inspect Pluck's live x402 v2 payment challenge without paying.
 *
 * The paid endpoint normally answers HTTP 402 with a JSON body and a
 * PAYMENT-REQUIRED header. This script prints the JSON body. A paid agent
 * would instead retry with PAYMENT-SIGNATURE (x402 v2), Authorization:
 * Payment (Tempo MPP), or x-pluck-key.
 *
 * Usage:
 *   node x402-challenge.mjs "Your hook text"
 */

const PLUCK_ORIGIN = process.env.PLUCK_ORIGIN ?? "https://plucklive.com";
const X402_ENDPOINT = `${PLUCK_ORIGIN}/api/x402/score-hook`;

export async function inspectX402Challenge(hook, product = "") {
  const url = new URL(X402_ENDPOINT);
  url.searchParams.set("hook", hook || "Stop buying bitter matcha");
  if (product) url.searchParams.set("product", product);

  const response = await fetch(url, { headers: { accept: "application/json" } });
  const body = await response.text();

  let json;
  try {
    json = JSON.parse(body);
  } catch {
    json = { raw: body.slice(0, 1000) };
  }

  return {
    httpStatus: response.status,
    paymentRequiredHeaderPresent: response.headers.has("payment-required"),
    body: json,
  };
}

const isCli = import.meta.url === `file://${process.argv[1]}`;
if (isCli) {
  const hook = process.argv[2] ?? "Stop buying bitter matcha";
  const product = process.argv[3] ?? "";
  const result = await inspectX402Challenge(hook, product);
  console.log(JSON.stringify(result, null, 2));
}
