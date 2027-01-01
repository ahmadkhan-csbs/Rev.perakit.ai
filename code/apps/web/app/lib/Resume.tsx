"use client";
import { useState } from "react";
import { compareSkills, extractResume } from "./resume";

export function Resume({jd,resume,setResume}:{jd:string;resume:string;setResume:(value:string)=>void}) {
  const [status,setStatus] = useState("");
  const [busy,setBusy] = useState(false);
  const {found,missing} = compareSkills(resume,jd);
  return <details style={{marginTop:16}}>
    <summary style={{cursor:"pointer",color:"#68eba1"}}>Résumé & skill match {resume && "· Attached"}</summary>
    <label htmlFor="resumeFile">Choose PDF, TXT or Markdown · 5 MB max</label>
    <input id="resumeFile" type="file" accept=".pdf,.txt,.md" disabled={busy} onChange={async e=>{
      const file=e.target.files?.[0];
      if (!file) return;
      e.target.value="";
      setBusy(true);
      setStatus("Reading file…");
      try {
        const text=await extractResume(file);
        if (!text) throw Error();
        setResume(text.slice(0,12000));
        setStatus(text.length>12000 ? "Using the first 12,000 characters." : "File read on this device.");
      } catch {setStatus("Could not read this file. Paste the text or choose a searchable PDF up to 25 pages.");}
      finally {setBusy(false);}
    }}/>
    <div role="status">{status}</div>
    <label htmlFor="resume">Review the text and remove personal details</label>
    <textarea id="resume" rows={4} maxLength={12000} value={resume} disabled={busy} onChange={e=>setResume(e.target.value)}/>
    {resume && <>
      <p>{jd.trim()?"Shared keywords":"Skills mentioned"} · {found.join(", ")||"None found"}</p>
      {jd.trim() && <p>Job keywords missing from résumé · {missing.join(", ")||"None found"}</p>}
      <small>Local keyword comparison using a short skills list. This does not predict hiring decisions.</small>
      <div><button onClick={()=>{setResume("");setStatus("");}}>Remove résumé</button></div>
    </>}
  </details>;
}
