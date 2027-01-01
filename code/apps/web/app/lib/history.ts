import { rounds, type Round, type Entry, type Report } from "../mock/practice";

export type RecordItem = {
  id:string; date:number; role:string; mode:Round | "live"; local:boolean;
  entries:Entry[]; report:Report | null; notes?:string;
};
export const validId = (id:unknown):id is string => typeof id==="string" && /^[a-f0-9-]{36}$/.test(id);
const str = (value:unknown) => typeof value === "string";
const metric = (n:unknown) => n===null || (typeof n==="number" && Number.isFinite(n) && n>=0);
export function valid(item:RecordItem) {
  if (!item || !validId(item.id) || !Number.isSafeInteger(item.date) || item.date<1 || item.date>8640000000000000 ||
      !str(item.role) || typeof item.local!=="boolean" || !Array.isArray(item.entries)) return false;
  if (item.mode==="live") return str(item.notes) && item.report===null && !item.entries.length;
  if (!Object.hasOwn(rounds,item.mode) || !item.entries.length || !item.entries.every(e=>e && str(e.question) &&
    str(e.answer) && Number.isSafeInteger(e.durationSeconds) && e.durationSeconds>=0)) return false;
  const r = item.report;
  return r===null || (!item.local && !!r && typeof r.overallScore==="number" && r.overallScore>=0 && r.overallScore<=100 &&
    [r.strengths,r.improvements].every(a=>Array.isArray(a) && a.every(str)) &&
    [r.confidenceAssessment,r.confidenceLevel,r.paceFeedback,r.fillerFeedback,r.feedback].every(str) &&
    [r.wpm,r.fillers,r.fillerRate].every(metric) && Array.isArray(r.questionFeedback) &&
    r.questionFeedback.every(q=>q && str(q.tip) && metric(q.score)));
}
const prefix = "rev:history:guest:";
export function removeDevice(id:string) {
  if (validId(id)) localStorage.removeItem(prefix+id);
}
export function historyFor() {
  const items:RecordItem[]=[];
  for (const key of Object.keys(localStorage)) {
    if (!key.startsWith(prefix)) continue;
    try {
      const item = JSON.parse(localStorage.getItem(key) || "null");
      if (valid(item) && key===prefix+item.id) items.push(item);
    } catch { /* One damaged entry must not hide the others. */ }
  }
  return items;
}
export function saveDevice(item:RecordItem) {
  if (!valid(item)) throw Error("Unable to save");
  localStorage.setItem(prefix+item.id,JSON.stringify(item));
}
