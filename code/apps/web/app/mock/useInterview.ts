import { useEffect, useRef, useState } from "react";
import { questionsFrom } from "../../../../packages/ai/src/mock";
import { parseReport, type Entry, type Report } from "./practice";

const gateway = process.env.NEXT_PUBLIC_GATEWAY_URL ?? "ws://localhost:8080";
type Stage = "setup" | "loading" | "asking" | "reporting" | "done";
type Request = {type:"mock-questions"; role:string; jdText:string} | {type:"mock-report"; role:string; qa:Entry[]};

export function useInterview() {
  const [stage, setStage] = useState<Stage>("setup");
  const [questions, setQuestions] = useState<string[]>([]);
  const [answer, setAnswer] = useState("");
  const [entries, setEntries] = useState<Entry[]>([]);
  const [report, setReport] = useState<Report | null>(null);
  const [message, setMessage] = useState("");
  const [local, setLocal] = useState(false);
  const [requestingMic, setRequestingMic] = useState(false);
  const [mic, setMic] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [auto, setAuto] = useState(false);
  const [voice, setVoice] = useState("");
  const [rate, setRate] = useState(1);
  const [seconds, setSeconds] = useState(0);
  const ws = useRef<WebSocket | null>(null);
  const pending = useRef<Request["type"] | null>(null);
  const timeout = useRef<number | undefined>(undefined);
  const turn = useRef(0);
  const audio = useRef<MediaRecorder | null>(null);
  const speech = useRef<SpeechSynthesisUtterance | null>(null);
  const listening = useRef(false);
  const canRecord = useRef(true);
  const started = useRef(0);
  const role = useRef("");
  const index = entries.length;
  const elapsed = () => Math.floor((Date.now() - started.current) / 1000);

  useEffect(() => {
    if (stage !== "asking") return;
    const timer = window.setInterval(() => setSeconds(elapsed()), 1000);
    return () => clearInterval(timer);
  }, [stage, index]);

  function stopVoice() {
    speech.current = null;
    window.speechSynthesis?.cancel();
    setSpeaking(false);
  }

  // Only a manual stop may finish transcribing in the current answer.
  const finishing = useRef(false);
  function stopMic(flush = false) {
    finishing.current = flush && audio.current !== null;
    turn.current++;
    listening.current = false;
    const recorder = audio.current;
    audio.current = null;
    if (recorder && recorder.state !== "inactive") recorder.stop();
    recorder?.stream.getTracks().forEach(track => track.stop());
    setRequestingMic(false);
    setMic(false);
  }

  async function startMic() {
    if (listening.current) return;
    const socket = ws.current;
    if (!canRecord.current || socket?.readyState !== WebSocket.OPEN) {
      setMessage("Voice is unavailable. Type your answer to continue.");
      return;
    }
    stopVoice();
    finishing.current = false;
    listening.current = true;
    setRequestingMic(true);
    const id = ++turn.current;
    let stream: MediaStream | undefined;
    try {
      stream = await navigator.mediaDevices.getUserMedia({audio:true});
      if (turn.current !== id) {
        stream.getTracks().forEach(track => track.stop());
        return;
      }
      const recorder = new MediaRecorder(stream, {mimeType:"audio/webm;codecs=opus"});
      audio.current = recorder;
      recorder.ondataavailable = e => {
        if ((audio.current === recorder || (finishing.current && turn.current === id + 1)) && e.data.size && socket.readyState === WebSocket.OPEN) socket.send(e.data);
      };
      recorder.onerror = () => {
        if (audio.current !== recorder) return;
        stopMic();
        setMessage("Recording stopped. You can type the rest of your answer.");
      };
      recorder.start(250);
      setRequestingMic(false);
      setMic(true);
      setMessage("");
    } catch {
      stream?.getTracks().forEach(track => track.stop());
      if (turn.current === id) {
        stopMic();
        setMessage("Check microphone permission and WebM support, or type your answer.");
      }
    }
  }

  function play(text: string) {
    if (!window.speechSynthesis) {
      setMessage("Read-aloud is unavailable in this browser. You can still type your answer.");
      return;
    }
    stopVoice();
    stopMic();
    const line = new SpeechSynthesisUtterance(text);
    speech.current = line;
    line.rate = rate;
    line.voice = window.speechSynthesis.getVoices().find(v => v.voiceURI === voice) ?? null;
    line.onstart = () => { if (speech.current === line) setSpeaking(true); };
    line.onerror = () => { if (speech.current === line) setSpeaking(false); };
    line.onend = () => {
      if (speech.current !== line) return;
      speech.current = null;
      setSpeaking(false);
      if (auto && canRecord.current) void startMic();
    };
    window.speechSynthesis.speak(line);
  }

  function clearRequest() {
    clearTimeout(timeout.current);
    pending.current = null;
  }

  function disconnect() {
    clearRequest();
    const socket = ws.current;
    ws.current = null;
    socket?.close();
    stopVoice();
    stopMic();
  }

  useEffect(() => {
    const leave = () => pending.current ? fail() : disconnect();
    window.addEventListener("pagehide", leave);
    return () => {
      window.removeEventListener("pagehide", leave);
      disconnect();
    };
  }, []);

  function fail() {
    const request = pending.current;
    disconnect();
    if (request === "mock-questions") {
      setStage("setup");
      setMessage("Questions unavailable. Check the gateway and AI provider, retry or start local practice.");
    } else if (request === "mock-report") {
      setStage("done");
      setMessage("AI feedback unavailable. Your answers are below. Retry or save your practice summary.");
    } else {
      setMessage("Gateway disconnected. Keep typing. We’ll reconnect when you request feedback.");
    }
  }

  function ask(items: string[], position: number, readAloud: boolean) {
    setAnswer("");
    started.current = Date.now();
    setSeconds(0);
    setStage("asking");
    if (readAloud) play(items[position]);
  }

  function request(data: Request) {
    const current = ws.current;
    const reuse = data.type === "mock-report" && current?.readyState === WebSocket.OPEN;
    if (!reuse) disconnect();
    setMessage("");
    pending.current = data.type;
    setStage(data.type === "mock-questions" ? "loading" : "reporting");
    timeout.current = window.setTimeout(fail, 60000);
    try {
      if (reuse) {
        current.send(JSON.stringify(data));
        return;
      }
      canRecord.current = true;
      const url = new URL(gateway);
      url.searchParams.set("speaker","candidate");
      const socket = new WebSocket(url);
      ws.current = socket;
      socket.onopen = () => {
        if (ws.current === socket) socket.send(JSON.stringify(data));
      };
      socket.onerror = socket.onclose = () => { if (ws.current === socket) fail(); };
      socket.onmessage = event => {
        if (ws.current !== socket) return;
        try {
          const packet = JSON.parse(event.data);
          if (packet.type === "error" && packet.source === "mock") return fail();
          if (packet.type === "error" && packet.source === "deepgram" && pending.current !== "mock-report") {
            canRecord.current = false;
            stopMic();
            setMessage("Voice transcription unavailable. Type your answer instead.");
          }
          if (packet.type === "transcript" && packet.isFinal && (audio.current || finishing.current) && typeof packet.text === "string") {
            setAnswer(previous => [previous, packet.text].filter(Boolean).join(" "));
          }
          if (packet.type !== pending.current) return;
          if (packet.type === "mock-questions") {
            const items = questionsFrom(packet);
            clearRequest();
            setQuestions(items);
            ask(items, 0, true);
          } else if (packet.type === "mock-report") {
            const result = parseReport(packet.report);
            disconnect();
            setReport(result);
            setStage("done");
          }
        } catch { fail(); }
      };
    } catch { fail(); }
  }

  function begin(target: string, jd: string, practice?: string[]) {
    role.current = target;
    setLocal(Boolean(practice));
    setMessage("");
    if (practice) {
      setQuestions(practice);
      ask(practice, 0, false);
    } else request({type:"mock-questions",role:target,jdText:jd});
  }

  function evaluate(qa: Entry[]) {
    request({type:"mock-report",role:role.current,qa});
  }

  function next() {
    if (!answer.trim() || stage !== "asking") return;
    stopVoice();
    stopMic();
    const all = [...entries, {question:questions[index],answer:answer.trim(),durationSeconds:Math.max(1,elapsed())}];
    setEntries(all);
    if (all.length < questions.length) ask(questions, all.length, !local);
    else if (local) setStage("done");
    else evaluate(all);
  }

  function reset() {
    disconnect();
    setStage("setup");
    setReport(null);
    setEntries([]);
    setAnswer("");
    setMessage("");
  }

  return {stage, questions, answer, setAnswer, entries, report, message, local, mic, requestingMic, speaking,
    auto, setAuto, voice, setVoice, rate, setRate, seconds, begin, next, reset, play, stopVoice,
    startMic, stopMic: () => stopMic(true), retry: () => evaluate(entries), cancel: () => {
      disconnect();
      setMessage("");
      setStage(stage === "loading" ? "setup" : "done");
    }};
}
