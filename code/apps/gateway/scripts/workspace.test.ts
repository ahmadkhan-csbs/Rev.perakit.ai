import assert from "node:assert/strict";
import { test } from "node:test";
import { MeshCircuitBreaker, generateMockQuestions } from "@rev/ai";
import { saveSessionToDb } from "@rev/db";

test("explicit engine preference preserves fallback order", () => {
  const engines = ["groq", "gemini", "cerebras", "openrouter"];
  const mesh = new MeshCircuitBreaker();
  for (const name of engines) process.env[name.toUpperCase() + "_API_KEY"] = "test";
  for (const first of engines) {
    assert.deepEqual(mesh.getOrderedMesh(first), [
      first, ...engines.filter(name => name !== first),
    ]);
  }
  assert.deepEqual(mesh.getOrderedMesh("auto"), engines);
});

test("unexpected response content falls back to the second provider", async t => {
  process.env.GROQ_API_KEY = "test";
  process.env.GEMINI_API_KEY = "test";
  let attempts = 0;
  t.mock.method(globalThis, "fetch", async () => Response.json(++attempts === 1
    ? { choices: [{ message: { content: {} } }] }
    : { candidates: [{ content: { parts: [{ text: '{"questions":["ok"]}' }] } }] }
  ));
  assert.deepEqual(await generateMockQuestions("test"), ["ok"]);
  assert.equal(attempts, 2);
});

test("session storage is optional without a database", async () => {
  delete process.env.DATABASE_URL;
  assert.equal(await saveSessionToDb({
    startedAt: new Date(0), endedAt: new Date(0), billedSeconds: 0, transcript: [],
  }), false);
});
