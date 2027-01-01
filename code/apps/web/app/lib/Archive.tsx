"use client";
import { useEffect, useRef, useState } from "react";
import { saveDevice, type RecordItem } from "./history";

export function Archive({item,manual=false}:{item:RecordItem;manual?:boolean}) {
  const [status,setStatus] = useState("");
  const started = useRef(false);
  function save() {
    setStatus("Saving…");
    try {
      saveDevice(item);
      setStatus("Saved on this device.");
    } catch { setStatus("Save failed. Check browser storage or download a copy."); }
  }
  useEffect(()=>{
    if (manual || started.current) return;
    started.current=true;
    save();
  },[]);
  return <div style={{margin:"12px 0",fontSize:14}} className="revArchive">
    <style>{'@media print { .revArchive { display:none } }'}</style>
    <span role="status">{status}</span>{" "}
    {status.startsWith("Saved") ? <a style={{color:"#68eba1"}} href="/dashboard#history">View history →</a> :
      <button disabled={status==="Saving…"} onClick={save}>{manual && !status ? (item.mode==="live"?"Save notes to device":"Save report to device") : "Retry save"}</button>}
  </div>;
}
