"use client";

import {useEffect,useState} from "react";

import {type RecordItem,historyFor,removeDevice} from "../lib/history";
import {rounds,clock,words} from "../mock/practice";

import s from "../site.module.css";

const label=(r:RecordItem)=>r.mode==="live"?"Live notes":rounds[r.mode].name;
const date=(ms:number)=>new Date(ms).toLocaleString(undefined,{dateStyle:"medium",timeStyle:"short"});
const duration=(r:RecordItem)=>r.entries.reduce((sum,e)=>sum+e.durationSeconds,0);

function Review({item}:{item:RecordItem}) {
  const r=item.report;
  return <>
    <div className={s.heading}>
      <div className={s.kicker}>{label(item)} · {date(item.date)}</div>
      <h2>{item.role}</h2>
      {item.mode!=="live" && <p>{item.entries.length} answers · {clock(duration(item))} elapsed · {r?r.overallScore+"/100":"Unscored"}</p>}
    </div>
    {r && <section className={s.panel}>
      <h2>Interview feedback</h2>
      <p>{r.confidenceLevel} {r.confidenceAssessment}</p>
      {r.feedback!==r.confidenceAssessment && <p>{r.feedback}</p>}
      <p>{r.wpm??"—"} words/min · {r.fillers??"—"} possible fillers · Pace includes typing and thinking time.</p>
      <p>{r.paceFeedback} {r.fillerFeedback}</p>
      {[r.strengths,r.improvements].map((items,i)=>items.length>0 && <div key={i}>
        <h3>{i?"Areas to improve":"Strengths"}</h3><ul>{items.map((value,n)=><li key={n}>{value}</li>)}</ul>
      </div>)}
    </section>}
    {item.mode==="live" ? <p className={s.answer}>{item.notes}</p> :
      item.entries.map((entry,i)=>{
        const tip=r?.questionFeedback[i];
        return <article className={s.panel} key={i}>
          <small>Question {i+1} · {clock(entry.durationSeconds)} · {words(entry.answer)} words</small>
          <h3>{entry.question}</h3><p className={s.answer}>{entry.answer}</p>
          {tip?.score!=null && <strong>{tip.score}/10</strong>}
          {tip?.tip && <p>{tip.tip}</p>}
        </article>;
      })}
    <div className={s.actions}>
      {item.mode!=="live" && <a className={s.primary} href={"/mock?retake="+item.id}>Retake same questions</a>}
      <button onClick={()=>window.print()}>Print / Save PDF</button>
    </div>
  </>;
}

export default function History() {
  const [all,setAll]=useState<RecordItem[]>([]);
  const [filter,setFilter]=useState("");
  const [selected,setSelected]=useState("");
  const [notice,setNotice]=useState("");
  function load() {
    try {
      setAll(historyFor().sort((a,b)=>b.date-a.date));
      setNotice("");
    } catch { setNotice("History is unavailable. Check browser storage."); }
  }
  useEffect(()=>{
    load();
    window.addEventListener("storage",load);
    window.addEventListener("pageshow",load);
    return ()=>{
      window.removeEventListener("storage",load);
      window.removeEventListener("pageshow",load);
    };
  },[]);
  const active=all.find(r=>r.id===selected);
  const items=all.filter(item=>!filter||item.mode===filter);
  const rated=items.filter(r=>r.report);
  const days=Array.from({length:7},(_,i)=>{
    const d=new Date();
    d.setDate(d.getDate()-6+i);
    return {day:d.toLocaleDateString(undefined,{weekday:"short"}),count:items.filter(r=>new Date(r.date).toDateString()===d.toDateString()).length};
  });
  const max=Math.max(1,...days.map(d=>d.count));

  function discard(id:string) {
    if (!confirm("Delete this report from this browser? This cannot be undone.")) return;
    try { removeDevice(id); load(); }
    catch { setNotice("Could not delete the report. Check browser storage."); }
  }
  return <section id="history" className={s.page} style={{padding:0}}>
    {notice && <p role="alert" className={s.alert}>{notice}</p>}
    {active ? <>
      <div className={s.actions}><button onClick={()=>setSelected("")}>← Back to history</button></div>
      <Review item={active}/>
    </> : <>
      <div className={s.heading}>
        <div className={s.kicker}>This browser</div>
        <div className={s.row}><h2>Your progress</h2><a className={s.primary} href="/mock">New practice →</a></div>
        <p>Anyone using this browser profile can read saved reports, even after sign-out. Delete copies on shared devices.</p>
      </div>
      <div className={s.row}>
        <label htmlFor="roundFilter">Filter history and totals</label>
        <select id="roundFilter" value={filter} onChange={e=>setFilter(e.target.value)}>
          <option value="">All rounds</option>
          {Object.entries(rounds).map(([id,round])=><option value={id} key={id}>{round.name}</option>)}
          <option value="live">Live notes</option>
        </select>
      </div>
      <div className={s.cards}>
        <div className={s.stat}>Saved reports<strong>{items.length}</strong></div>
        <div className={s.stat}>Practice time<strong>{clock(items.reduce((n,r)=>n+duration(r),0))}</strong></div>
        <div className={s.stat}>Latest AI score<strong>{rated.length?rated[0].report!.overallScore+"/100":"—"}</strong></div>
      </div>
      {items.length>0 && <section className={s.panel}><h2>Last seven days</h2><small>Reports per day · local time</small>
        <div className={s.chart}>{days.map(d=><div key={d.day}>{d.count}<i style={{height:Math.max(2,66*d.count/max)}}/>{d.day}</div>)}</div>
      </section>}
      <h2>Practice history</h2>
      {!items.length && <div className={s.panel}>
        <h3>{filter?"No reports for this round":"Your first report will appear here"}</h3>
        <p>Complete a round with device saving on, or save notes after a live session.</p>
        <a href="/mock">Start a mock interview →</a>
      </div>}
      {items.map(item=>{
        return <article key={item.id} className={s.panel}>
          <div className={s.row}><small>{date(item.date)} · {label(item)}</small>
            <span className={s.tag}>{item.report?item.report.overallScore+"/100":"Unscored"}</span></div>
          <h3>{item.role}</h3>
          <div className={s.actions}>
            <button onClick={()=>{setSelected(item.id);document.getElementById("history")?.scrollIntoView();}}>Review</button>
            {item.mode!=="live" && <a href={"/mock?retake="+item.id} className={s.button}>Retake</a>}
            <button onClick={()=>discard(item.id)}>Delete device copy</button>
          </div>
        </article>;
      })}
    </>}
  </section>;
}
