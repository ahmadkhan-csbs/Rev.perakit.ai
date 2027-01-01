// Keep this module free of provider configuration so the web client can also
// validate responses from older or separately deployed gateways.
function record(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" ? value as Record<string, unknown> : {};
}

function text(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function list(value: unknown) {
  return Array.isArray(value) ? value.map(text).filter(Boolean) : [];
}

function score(value: unknown, max: number) {
  return typeof value === "number" && value >= 0 && value <= max ? value : null;
}

export function questionsFrom(value: unknown) {
  const questions = list(Array.isArray(value) ? value : record(value).questions);
  if (!questions.length) throw new Error("No interview questions received");
  return [...new Set(questions)];
}

export function feedbackFrom(value: unknown) {
  const data = record(value);
  const overallScore = score(data.overallScore, 100);
  const assessment = text(data.confidenceAssessment) || text(data.feedback);
  if (overallScore === null || !assessment) throw new Error("Incomplete interview evaluation");
  const questionFeedback = Array.isArray(data.questionFeedback) ? data.questionFeedback.map(item => {
    const entry = record(item);
    return { question: text(entry.question), score: score(entry.score, 10), tip: text(entry.tip) };
  }) : [];
  return {
    overallScore, confidenceLevel: text(data.confidenceLevel), confidenceAssessment: assessment,
    feedback: text(data.feedback), strengths: list(data.strengths), improvements: list(data.improvements),
    questionFeedback,
  };
}
