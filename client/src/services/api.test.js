import test from "node:test";
import assert from "node:assert/strict";
import { apiRequest, buildApiUrl } from "./api.js";

const originalFetch = globalThis.fetch;
test.after(() => { globalThis.fetch = originalFetch; });

test("buildApiUrl uses local proxy by default", () => {
  assert.equal(buildApiUrl("/auth/me", ""), "/api/auth/me");
});

test("buildApiUrl joins a configured backend URL and path", () => {
  assert.equal(buildApiUrl("auth/me", "https://foodbridge-api.example.com/"), "https://foodbridge-api.example.com/api/auth/me");
});

test("apiRequest uses the API proxy and bearer token", async () => {
  let call;
  globalThis.fetch = async (url, options) => {
    call = { url, options };
    return new Response(JSON.stringify({ ok: true }), { status: 200 });
  };
  const result = await apiRequest("/auth/me", { token: "test-token" });
  assert.equal(call.url, "/api/auth/me");
  assert.equal(call.options.headers.Authorization, "Bearer test-token");
  assert.deepEqual(result, { ok: true });
});

test("apiRequest reports API error details", async () => {
  globalThis.fetch = async () => new Response(JSON.stringify({ message: "Unauthorized" }), { status: 401 });
  await assert.rejects(apiRequest("/auth/me"), { message: "Unauthorized" });
});

test("apiRequest rejects invalid success response JSON", async () => {
  globalThis.fetch = async () => new Response("invalid", { status: 200 });
  await assert.rejects(apiRequest("/auth/me"), { message: "The server returned an invalid response" });
});
