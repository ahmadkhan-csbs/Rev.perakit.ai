import assert from "node:assert/strict";
import { test } from "node:test";
import { MeshCircuitBreaker, evaluateMockAnswers, generateMockQuestions, retrieveRelevant } from "@rev/ai";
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

test("match accented and Hindi practice terms without partial ASCII hits", () => {
  const chunks = [
    {source: "NOTES", text: "A rich set of examples"},
    {source: "RESUME", text: "Zürich project"},
    {source: "JD", text: "इस परियोजना पर काम करें"},
  ];
  assert.deepEqual(retrieveRelevant("ZÜRich", chunks).map(c => c.source), ["RESUME"]);
  assert.deepEqual(retrieveRelevant("Zu\u0308rich", chunks).map(c => c.source), ["RESUME"]);
  assert.deepEqual(retrieveRelevant("परियोजना?", chunks).map(c => c.source), ["JD"]);
});

test("keep ASCII keyword ranking, short-word exclusion and result limits", () => {
  const chunks = [
    {source: "NOTES", text: "Project history"},
    {source: "RESUME", text: "Project delivery"},
  ];
  const result = retrieveRelevant("Project delivery", chunks, 1);
  assert.deepEqual(result, [{...chunks[1], score: 2}]);
  assert.deepEqual(retrieveRelevant("of and", chunks), []);
});


const practiceAnswers = [{question: "Example?", answer: "One two three", durationSeconds: 60}];

test("failed evaluations never become scored interviews", async t => {
  process.env.GROQ_API_KEY = "test";
  process.env.GEMINI_API_KEY = "test";
  t.mock.method(globalThis, "fetch", async () => new Response(null, {status: 503}));
  await assert.rejects(evaluateMockAnswers(practiceAnswers));
});

test("respect the 100 point scale and reject incomplete reports and empty rounds", async t => {
  process.env.GROQ_API_KEY = "test";
  let content = "";
  t.mock.method(globalThis, "fetch", async () => Response.json({choices: [{message: {content}}]}));
  for (const overallScore of [0, 8, 10, 85, 100]) {
    content = JSON.stringify({ overallScore, feedback: "Try another example." });
    const report = await evaluateMockAnswers(practiceAnswers);
    assert.equal(report.overallScore, overallScore);
    assert.equal(report.metrics.totalWords, 3);
    assert.deepEqual(report.questionFeedback, []);
  }
  for (const raw of ["invalid", "{}", '{"overallScore":105,"feedback":"test"}', '{"overallScore":80}']) {
    content = raw;
    await assert.rejects(evaluateMockAnswers(practiceAnswers));
  }
  content = '{"questions":["  ",null]}';
  await assert.rejects(generateMockQuestions("test"));
});
