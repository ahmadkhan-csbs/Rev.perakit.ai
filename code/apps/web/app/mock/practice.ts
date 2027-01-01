import { feedbackFrom } from "../../../../packages/ai/src/mock";

export const rounds = {
  tech: {
    name: "Technical", prompt: "Technical Coding Round", focus: "Code, debugging and trade-offs",
    questions: [
      "How would you find the first unique item in a stream? Explain your data structures and their cost.",
      "A release doubles response times for some users. How would you narrow down the cause?",
      "Describe a difficult bug you fixed. Which test would have caught it earlier?",
    ],
    guide: "Explain the constraints, walk through your solution and test an edge case.",
  },
  sys: {
    name: "System design", prompt: "System Design Round", focus: "Scale, reliability and data",
    questions: [
      "Design a link shortener. What would you ask before choosing the storage model?",
      "One link gets a million visits in a minute. Where would you expect failures and how would you respond?",
      "How would you measure clicks without slowing down redirects or counting retries twice?",
    ],
    guide: "State your assumptions, estimate the load and explain one failure scenario.",
  },
  hr: {
    name: "Behavioral", prompt: "HR Behavioral Round", focus: "Teamwork and ownership",
    questions: [
      "Tell me about a disagreement with a teammate. What did you do and what changed?",
      "Describe a time you missed a deadline. How did you communicate the risk?",
      "Which piece of feedback changed your approach to work? Give a specific example.",
    ],
    guide: "Describe the situation, your task, the action you took and the result.",
  },
};
export type Round = keyof typeof rounds;
export type Entry = { question: string; answer: string; durationSeconds: number };
export type Report = ReturnType<typeof parseReport>;

export function parseReport(data: unknown) {
  const feedback = feedbackFrom(data);
  const m = (data as { metrics?: Record<string, unknown> }).metrics;
  const valid = (n: unknown) => typeof n === "number" && Number.isFinite(n) && n >= 0;
  return {
    ...feedback,
    wpm: valid(m?.wpm) ? Number(m?.wpm) : null,
    fillers: valid(m?.totalFillers) ? Number(m?.totalFillers) : null,
    fillerRate: valid(m?.fillerRatePercent) ? Number(m?.fillerRatePercent) : null,
    paceFeedback: typeof m?.paceFeedback === "string" ? m.paceFeedback : "",
    fillerFeedback: typeof m?.fillerFeedback === "string" ? m.fillerFeedback : "",
  };
}

export function words(answer: string) {
  return answer.trim().split(/\s+/).filter(Boolean).length;
}

export function clock(seconds: number) {
  return [Math.floor(seconds / 60), seconds % 60].map(n => String(n).padStart(2,"0")).join(":");
}
