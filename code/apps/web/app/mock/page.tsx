"use client";

import { useEffect, useRef, useState } from "react";
import { clock, rounds, words, type Round } from "./practice";
import { useInterview } from "./useInterview";
import { Archive } from "../lib/Archive";
import { Resume } from "../lib/Resume";
import { compareSkills } from "../lib/resume";
import { historyFor, validId } from "../lib/history";
import s from "./mock.module.css";

const roles = [
  "Senior Backend Engineer (Node/Python)", "Fullstack Developer (React & Node)",
  "Frontend Engineer (React/Next.js)", "System Design & Cloud Architect",
  "Java / Spring Boot Developer", "AI & Python Engineer",
];

function Wave() {
  return <svg aria-hidden="true" viewBox="0 0 280 70" width="280" height="70">
    {Array.from({length:56}, (_, i) => {
      const h = 3 + Math.abs(Math.cos(i * 0.56) * Math.sin(i * 0.17) * Math.sin(i * Math.PI / 56)) * 61;
      return <rect key={i} x={5*i} y={(70-h)/2} width="2.8" height={h} rx="1.4" fill="currentColor" />;
    })}
  </svg>;
}

export default function MockPage() {
  const [role, setRole] = useState(roles[0]);
  const [mode, setMode] = useState<Round>("tech");
  const [resume,setResume] = useState("");
  const [record,setRecord] = useState({id:"",date:0});
  const [repeat,setRepeat] = useState<{role:string;mode:Round;questions:string[]} | null>(null);
  const [repeatMessage,setRepeatMessage] = useState("");
  const [save,setSave] = useState(false);
  useEffect(()=>{
    const params=new URLSearchParams(location.search);
    const requested=params.get("round");
    if (requested && Object.hasOwn(rounds,requested)) setMode(requested as Round);
    const id=params.get("retake");
    if (!validId(id)) return;

    try {
      const previous=historyFor().find(item=>item.id===id);
      if (!previous || previous.mode==="live") throw Error();
      setRole(previous.role);
      setMode(previous.mode);
      setRepeat({role:previous.role,mode:previous.mode,questions:previous.entries.map(e=>e.question)});
    } catch { setRepeatMessage("Previous round unavailable. Start a new one."); }
  },[]);
  const [jd, setJd] = useState("");
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [copyStatus, setCopyStatus] = useState("");
  const reportBody = useRef<HTMLDivElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const session = useInterview();
  const {stage, entries, questions, report, answer, local, mic, requestingMic, speaking} = session;
  const round = rounds[mode];
  const question = questions[entries.length];

  useEffect(() => {
    const synth = window.speechSynthesis;
    if (!synth) return;
    const refresh = () => setVoices(synth.getVoices().filter(v => /^(en|hi)/i.test(v.lang)));
    refresh();
    synth.addEventListener("voiceschanged", refresh);
    return () => synth.removeEventListener("voiceschanged", refresh);
  }, []);

  useEffect(() => {
    title.current?.focus();
    setCopyStatus("");
  }, [stage, question]);

  async function copyReport() {
    try {
      await navigator.clipboard.writeText(reportBody.current!.innerText);
      setCopyStatus("Report copied.");
    } catch {
      setCopyStatus("Copy failed. Select the report text and copy it manually.");
    }
  }

  function retake() {
    if (!repeat) return;
    setRole(repeat.role);
    setMode(repeat.mode);
    setRecord({id:crypto.randomUUID(), date:Date.now()});
    session.begin(repeat.role + " (" + rounds[repeat.mode].prompt + ")", "", repeat.questions);
  }

  function start(offline: boolean) {
    const target = role.trim();
    if (!target) return;
    setRecord({id:crypto.randomUUID(), date:Date.now()});
    const skill = compareSkills(resume,jd).found[0];
    const context = [jd.trim(),resume.trim() && "Candidate résumé\n"+resume.trim()].filter(Boolean).join("\n\n");
    session.begin(target + " (" + round.prompt + ")", context, offline ? [
      skill ? "Tell me about a time you used "+skill+" in a project. What would you do differently as a "+target+"?" :
      "What experience best prepares you for the " + target + " role? Walk through one example.",
      ...round.questions,
    ] : undefined);
  }

  return <main className={s.page}>
    <nav className={s.nav} aria-label="Main navigation">
      <a href="/" className={s.logo}><span aria-hidden="true">R</span> Rev.perakit.ai</a>
      <div className={s.row}><a href="/">Home</a><a href="/dashboard">Dashboard</a><a href="/session">Live session</a></div>
    </nav>

    {session.message && <p className={s.alert} role="alert">{session.message}</p>}

    {stage === "setup" && <>
      <header className={s.intro}>
        <div><div className={s.eyebrow}>Practice studio</div>
          <h1>Mock interview</h1>
          <p>Choose a round, practice your answers and review them at your own pace.</p>
        </div>
        <Wave />
      </header>
      <div className={s.layout}>
        <section className={s.panel}>
          <h2>Set up your round</h2>
          {repeatMessage && <p role="alert">{repeatMessage}</p>}
          {repeat && <div>
            <p>Original round · {repeat.role} · {rounds[repeat.mode].name}</p>
            <button onClick={retake}>Retake same questions locally →</button>
            <p>Use the settings below to start a new round instead.</p>
          </div>}
          <label htmlFor="role">Target role</label>
          <input id="role" value={role} required maxLength={180} placeholder="Enter a role" onChange={e => setRole(e.target.value)} />
          {!role.trim() && <p role="alert">Enter a target role to start.</p>}
          <div className={s.chips}>{roles.map(item =>
            <button key={item} aria-pressed={role === item} onClick={() => setRole(item)}>{item}</button>
          )}</div>
          <fieldset><legend>Interview type</legend>
            <div className={s.rounds}>{(Object.keys(rounds) as Round[]).map(id =>
              <button key={id} aria-pressed={id === mode} onClick={() => setMode(id)}>
                <strong>{rounds[id].name}</strong><small>{rounds[id].focus}</small>
              </button>
            )}</div>
          </fieldset>
          <label htmlFor="jd">Job description <small>Optional · Skill match and AI</small></label>
          <textarea id="jd" rows={3} maxLength={8000} value={jd} onChange={e => setJd(e.target.value)} placeholder="Paste the responsibilities or skills you want to practice." />
          <Resume jd={jd} resume={resume} setResume={setResume}/>
          <label className={s.check}><input type="checkbox" checked={save} onChange={e=>setSave(e.target.checked)}/> Save completed answers on this device</label>
          <small>Optional. Avoid on shared devices. Anyone using this browser profile may access saved answers.</small>
        </section>
        <aside className={s.stack}>
          <section className={s.panel}>
            <div className={s.eyebrow}>AI interview</div>
            <h2>Voice & feedback</h2>
            <label htmlFor="voice">Interviewer voice</label>
            <select id="voice" value={session.voice} onChange={e => session.setVoice(e.target.value)}>
              <option value="">Browser default</option>
              {voices.map(v => <option key={v.voiceURI} value={v.voiceURI}>{v.name} ({v.lang})</option>)}
            </select>
            <label htmlFor="speed">Speaking speed</label>
            <select id="speed" value={session.rate} onChange={e => session.setRate(Number(e.target.value))}>
              <option value={0.9}>0.9× · Slow</option><option value={1}>1× · Normal</option><option value={1.1}>1.1× · Fast</option>
            </select>
            <label className={s.check}><input type="checkbox" checked={session.auto} onChange={e => session.setAuto(e.target.checked)} /> Start mic after each question</label>
            <p>AI providers receive the role, attached résumé text, job description and answers. Microphone audio goes to Deepgram when recording.</p>
            <button className={s.primary} disabled={!role.trim()} onClick={() => start(false)}>Start AI interview →</button>
          </section>
          <section className={s.local}>
            <h2>Local practice</h2>
            <p>Practice with written questions and a printable self-review. Type in this tab without a microphone, gateway or API key.</p>
            <button disabled={!role.trim()} onClick={() => start(true)}>Start local practice →</button>
          </section>
        </aside>
      </div>
    </>}

    {(stage === "loading" || stage === "reporting") && <section className={s.center}>
      <Wave />
      <h1 ref={title} tabIndex={-1} aria-live="polite">{stage === "loading" ? "Preparing questions…" : "Reviewing your answers…"}</h1>
      <button onClick={session.cancel}>{stage === "loading" ? "Back to setup" : "View answers without feedback"}</button>
    </section>}

    {stage === "asking" && <section className={s.focus}>
      <div className={s.row}>
        <span className={s.eyebrow}>{local ? "Local practice" : "AI interview"} · {round.name}</span>
        <span>Question {entries.length+1} of {questions.length}</span>
      </div>
      <progress value={entries.length+1} max={questions.length} aria-label="Current question" />
      <div className={s.panel}>
        <h1 ref={title} tabIndex={-1}>{question}</h1>
        {!local && <div className={s.row}>
          <button onClick={() => speaking ? session.stopVoice() : session.play(question)}>{speaking ? "Stop voice" : "Read question aloud"}</button>
          <button aria-pressed={mic} onClick={() => mic || requestingMic ? session.stopMic() : session.startMic()}>{requestingMic ? "Cancel microphone" : mic ? "Stop recording" : "Start microphone"}</button>
          {mic && <span role="status" className={s.eyebrow}>Recording</span>}
        </div>}
        <label htmlFor="answer">Your answer</label>
        <textarea id="answer" rows={7} value={answer} onChange={e => session.setAnswer(e.target.value)}
          placeholder={local ? "Write your answer here…" : "Type an answer or review the transcript before continuing…"} />
        <div className={s.row}><small>{words(answer)} words · {clock(session.seconds)} elapsed</small>
          {mic && session.seconds > 0 && <small>{Math.round(words(answer)*60/session.seconds)} words/min so far</small>}
        </div>
        <p>{round.guide}</p>
        <div className={s.row}>
          <button onClick={() => { if (confirm("Discard this practice round and return to setup?")) session.reset(); }}>End round</button>
          <button className={s.primary} disabled={!answer.trim()} onClick={session.next}>
            {entries.length + 1 < questions.length ? "Next question →" : local ? "Review answers" : "Get AI feedback"}
          </button>
        </div>
      </div>
    </section>}

    {stage === "done" && <section className={s.focus}>
      <div ref={reportBody}>
        <div className={s.eyebrow}>Rev.perakit.ai · {round.name}</div>
        <h1 ref={title} tabIndex={-1}>{report ? "Interview feedback" : "Practice summary"}</h1>
        <p>{role} · {entries.length} answers · {words(entries.map(e => e.answer).join(" "))} words · {clock(entries.reduce((n,e) => n+e.durationSeconds,0))} elapsed</p>
        {report ? <>
          <div className={s.metrics}>
            <article><small>AI score</small><strong>{report.overallScore}/100</strong>{report.confidenceLevel}</article>
            <article><small>Answer pace</small><strong>{report.wpm ?? "—"}</strong>words per minute</article>
            <article><small>Possible fillers</small><strong>{report.fillers ?? "—"}</strong>{report.fillerRate !== null && report.fillerRate + "% of words"}</article>
          </div>
          <p>{report.confidenceAssessment}</p>
          {report.feedback && report.feedback !== report.confidenceAssessment && <p>{report.feedback}</p>}
          <small>Pace includes reading, thinking and typing time. Filler counts are estimates based on the answer text.</small>
          {report.paceFeedback && <p>{report.paceFeedback}</p>}
          {report.fillerFeedback && <p>{report.fillerFeedback}</p>}
          {[report.strengths,report.improvements].map((items,i) => items.length > 0 && <div key={i}>
            <h2>{i ? "Areas to improve" : "Strengths"}</h2>
            <ul>{items.map((item,j) => <li key={j}>{item}</li>)}</ul>
          </div>)}
        </> : <p>No AI evaluation. Use this checklist to review your answers. {round.guide}</p>}
        <h2>Question breakdown</h2>
        {entries.map((entry,i) => {
          const feedback = report?.questionFeedback[i];
          return <article className={s.panel} key={i}>
            <small>Question {i+1} · {clock(entry.durationSeconds)} · {words(entry.answer)} words</small>
            <h3>{entry.question}</h3>
            <p className={s.answer}>{entry.answer}</p>
            {feedback?.score != null && <strong>Score {feedback.score}/10</strong>}
            {feedback?.tip && <p>{feedback.tip}</p>}
          </article>;
        })}
      </div>
      <Archive manual={!save} key={record.id} item={{...record,role,mode,local,entries,report}}/>
      <footer className={s.row}>
        {!local && !report && <button className={s.primary} onClick={session.retry}>Retry feedback</button>}
        <button onClick={copyReport}>Copy report</button>
        <button onClick={() => window.print()}>Print / Save PDF</button>
        <button onClick={session.reset}>Practice again</button>
        <span role="status">{copyStatus}</span>
      </footer>
    </section>}
    <div className={s.legal} style={{marginTop:26,display:"flex",gap:20}}><a style={{color:"#68eba1"}} href="/privacy">Privacy Policy</a><a style={{color:"#68eba1"}} href="/terms">Terms</a></div>
  </main>;
}
