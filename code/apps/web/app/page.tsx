"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Shell } from "./lib/Shell";
import s from "./site.module.css";

const rounds = [
  ["Technical","How would you debug a slow API?","Reason through code, test cases and trade-offs."],
  ["System design","What breaks at a million requests?","Plan around scale, load spikes and failure."],
  ["Behavioral","How did you handle a disagreement?","Turn a team experience into a clear story."],
];


export default function Home() {
  const router = useRouter();
  const [showModal, setShowModal] = useState(false);
  const [modalPlan, setModalPlan] = useState({ name: "Pro Unlimited", price: "₹999/mo" });
  const [paid, setPaid] = useState(false);

  // Waitlist form state
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [role, setRole] = useState("Backend Engineer");
  const [unlocked, setUnlocked] = useState(false);

  function openCheckout(planName: string, price: string) {
    setModalPlan({ name: planName, price });
    setShowModal(true);
  }

  function handlePayment() {
    setPaid(true);
    const u = { name: name || "Candidate", role, plan: "pro" };
    localStorage.setItem("rev_user", JSON.stringify(u));
    setTimeout(() => {
      router.push("/dashboard");
    }, 1200);
  }

  function handleWaitlist(e: React.FormEvent) {
    e.preventDefault();
    const u = { name: name || "Candidate", contact, role, plan: "pro" };
    localStorage.setItem("rev_user", JSON.stringify(u));
    setUnlocked(true);
    setTimeout(() => {
      router.push("/dashboard");
    }, 1200);
  }

  return (
    <div style={{ minHeight: "100vh", background: "#060b07", color: "#e9f2ea", fontFamily: "system-ui, -apple-system, sans-serif" }}>
      <style>{`
        @media(max-width:720px) {
          #pricing, #pricing + section, #pricing ~ footer {overflow-wrap:anywhere}
          #pricing *, #pricing + section * {min-width:0;box-sizing:border-box;max-width:100%}
        }
      `}</style>
      <Shell hideFooter>
    <section className={s.hero}>
      <div>
        <div className={s.kicker}>Interview practice studio</div>
        <h1>Find the words.<br/><em>Own the room.</em></h1>
        <p>Practice a real answer, review what you said and try it again. Start with four written questions or connect a voice coach.</p>
        <div className={s.actions}>
          <a className={s.primary} href="/mock">Start free practice →</a>
          <a className={s.button} href="/dashboard">My dashboard</a>
        </div>
        <small>Local practice works without sign-in or an API key.</small>
      </div>
      <figure className={s.preview}>
        <div className={s.row}><span className={s.tag}>● &nbsp; Sample round</span><small>01 / 04</small></div>
        <svg viewBox="0 0 410 148" role="img" aria-label="Illustration of a speech waveform">
          <defs><linearGradient id="wave"><stop stopColor="#4ca583"/><stop offset=".5" stopColor="#bcffd1"/><stop offset="1" stopColor="#58d59d"/></linearGradient></defs>
          <g stroke="#96dabb" strokeOpacity=".12" strokeDasharray="2 5">
            {[14,44,74,104,134].map(y=><path key={y} d={`M0 ${y}H410`}/>)}
          </g>
          <g fill="url(#wave)">{Array.from({length:82},(_,i)=>{
            const a = Math.sin(i*.17)**2*.6 + Math.sin(i*.43)**2*.4;
            const h = 4 + 127*a*Math.sin(i*Math.PI/82)**1.7;
            return <rect key={i} x={i*5+1} y={74-h/2} width="3" height={h} rx="1.5"/>;
          })}</g>
        </svg>
        <figcaption>“Tell me about a difficult bug you fixed. Which test would have caught it earlier?”</figcaption>
        <div className={s.row}><small>Technical interview</small><a href="/mock?round=tech">Try the round ↗</a></div>
      </figure>
    </section>
    <section className={s.block}>
      <div className={s.kicker}>Choose a focus</div>
      <h2>What do you want to practice?</h2>
      <div className={s.cards}>{rounds.map(([name,prompt,description],i)=>
        <a className={s.choice} key={name} href={"/mock?round="+["tech","sys","hr"][i]}>
          <div className={s.row}><span>0{i+1} &nbsp; {name}</span>↗</div><h3>{prompt}</h3><p>{description}</p>
        </a>)}</div>
    </section>
    <section className={s.block}>
      <h2>Before your first round</h2>
      <details><summary>What can I use for free?</summary><p>Practice written answers, compare résumé keywords and print a self-review. You can save reports on this browser and delete them from the dashboard.</p></details>
      <details><summary>How does AI feedback work?</summary><p>Voice interviews require a configured gateway and provider accounts. Usage charges may apply. AI feedback is an estimate. Local practice never assigns a score.</p></details>
      <details><summary>Can I use this on a call?</summary><p>Only with permission from everyone and within the interview rules. Audio, screen content and text may be processed by external providers. Screen sharing can show overlays.</p></details>
    </section>
    </Shell>
      {/* ── PRICING SECTION ── */}
      <section id="pricing" style={{ maxWidth: 1100, margin: "0 auto", padding: "60px 20px" }}>
        <h2 style={{ textAlign: "center", fontSize: 28, fontWeight: 800, marginBottom: 8 }}>
          Launch Pricing — India ke liye 🇮🇳
        </h2>
        <p style={{ textAlign: "center", color: "#7a917e", margin: "0 auto 36px", fontSize: 14 }}>
          Demo plans only. Do not send money through this preview.
        </p>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 240px), 1fr))", gap: 18 }}>
          {/* Free */}
          <div style={pricingCard}>
            <h3 style={{ fontSize: 18, margin: "0 0 4px" }}>Free Trial</h3>
            <div style={{ fontSize: 32, fontWeight: 900, color: "#2ee86b", margin: "10px 0" }}>₹0</div>
            <ul style={priceUl}>
              <li>2 × 10-min live sessions</li>
              <li>1 free mock interview</li>
              <li>AI notes + PDF report</li>
            </ul>
            <Link href="/dashboard?plan=free" style={{ ...actionBtn, background: "#102316", color: "#2ee86b", border: "1px solid #2ee86b44" }}>
              Start Free
            </Link>
          </div>

          {/* Starter */}
          <div style={pricingCard}>
            <h3 style={{ fontSize: 18, margin: "0 0 4px" }}>Starter Pack</h3>
            <div style={{ fontSize: 32, fontWeight: 900, color: "#2ee86b", margin: "10px 0" }}>₹499</div>
            <ul style={priceUl}>
              <li>5 × 30-min live credits</li>
              <li>Resume + JD personalization</li>
              <li>Full transcripts & notes</li>
              <li>Valid 30 days</li>
            </ul>
            <button onClick={() => openCheckout("Starter Pack", "₹499")} style={{ ...actionBtn, background: "#102316", color: "#2ee86b", border: "1px solid #2ee86b44" }}>
              Pay ₹499 (UPI)
            </button>
          </div>

          {/* Pro */}
          <div style={{ ...pricingCard, border: "2px solid #2ee86b", background: "linear-gradient(180deg, #102316 0%, #0c1710 100%)", position: "relative" }}>
            <span style={{ position: "absolute", top: -12, left: "50%", transform: "translateX(-50%)", background: "#2ee86b", color: "#04140a", fontSize: 10, fontWeight: 800, padding: "2px 12px", borderRadius: 999 }}>
              MOST POPULAR
            </span>
            <h3 style={{ fontSize: 18, margin: "0 0 4px" }}>Pro Unlimited</h3>
            <div style={{ fontSize: 32, fontWeight: 900, color: "#2ee86b", margin: "10px 0" }}>₹999<small style={{ fontSize: 14, color: "#8ea492" }}>/mo</small></div>
            <ul style={priceUl}>
              <li>Unlimited live sessions</li>
              <li>Gemini Vision coding help</li>
              <li>Priority streaming speed</li>
              <li>All mock interview packs</li>
            </ul>
            <button onClick={() => openCheckout("Pro Unlimited", "₹999/mo")} style={{ ...actionBtn, background: "#2ee86b", color: "#04140a" }}>
              Get Pro ₹999
            </button>
          </div>

          {/* One-shot */}
          <div style={pricingCard}>
            <h3 style={{ fontSize: 18, margin: "0 0 4px" }}>One-shot Pack</h3>
            <div style={{ fontSize: 32, fontWeight: 900, color: "#2ee86b", margin: "10px 0" }}>₹299</div>
            <ul style={priceUl}>
              <li>1 × 60-min live session</li>
              <li>"Kal interview hai" pack</li>
              <li>Valid 7 days</li>
              <li>Full AI report</li>
            </ul>
            <button onClick={() => openCheckout("One-shot Pack", "₹299")} style={{ ...actionBtn, background: "#102316", color: "#2ee86b", border: "1px solid #2ee86b44" }}>
              Pay ₹299 (UPI)
            </button>
          </div>
        </div>
      </section>

      {/* ── WAITLIST / REGISTRATION FORM ── */}
      <section style={{ maxWidth: 560, margin: "0 auto", padding: "40px 20px 80px" }}>
        <div style={{ background: "#0c1710", border: "1.5px solid #1e3a24", borderRadius: 18, padding: 32 }}>
          <h2 style={{ fontSize: 22, margin: "0 0 6px", textAlign: "center" }}>
            Try the dashboard
          </h2>
          <p style={{ textAlign: "center", color: "#8ea492", fontSize: 13.5, margin: "0 0 22px" }}>
            This demo saves the details below in this browser. Use sample information or skip straight to the <Link href="/dashboard" style={{color:"#68eba1"}}>dashboard</Link>.
          </p>

          {!unlocked ? (
            <form onSubmit={handleWaitlist}>
              <div style={{ marginBottom: 14 }}>
                <label htmlFor="demo-name" style={formLbl}>Aapka Naam</label>
                <input required id="demo-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Tumhara naam" style={formInp} />
              </div>

              <div style={{ marginBottom: 14 }}>
                <label htmlFor="demo-contact" style={formLbl}>Email ya WhatsApp number</label>
                <input required id="demo-contact" value={contact} onChange={(e) => setContact(e.target.value)} placeholder="you@example.com / 98XXXXXXXX" style={formInp} />
              </div>

              <div style={{ marginBottom: 18 }}>
                <label htmlFor="demo-role" style={formLbl}>Target Job Role</label>
                <select id="demo-role" value={role} onChange={(e) => setRole(e.target.value)} style={formInp}>
                  <option>Backend Engineer</option>
                  <option>Frontend Engineer</option>
                  <option>Full-stack Developer</option>
                  <option>DevOps / Cloud</option>
                  <option>Data / AI Engineer</option>
                  <option>Other</option>
                </select>
              </div>

              <button type="submit" style={{ ...actionBtn, width: "100%", padding: "14px 0", fontSize: 15, background: "#2ee86b", color: "#04140a" }}>
                🚀 Unlock Dashboard & Start
              </button>
            </form>
          ) : (
            <div style={{ textAlign: "center", padding: "20px 0" }}>
              <div style={{ fontSize: 44, marginBottom: 8 }}>🎉</div>
              <h3 style={{ color: "#2ee86b", margin: "0 0 6px" }}>Access Unlocked!</h3>
              <p style={{ color: "#9db3a0", fontSize: 14 }}>Redirecting to your Dashboard…</p>
            </div>
          )}
        </div>
      </section>

      {/* ── CHECKOUT MODAL ── */}
      {showModal && (
        <div
          onClick={() => setShowModal(false)}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.85)",
            backdropFilter: "blur(8px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 999,
            padding: 16,
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: "#0c1710",
              border: "1.5px solid #2ee86b",
              borderRadius: 16,
              padding: "20px 24px",
              maxWidth: 420,
              width: "100%",
              maxHeight: "90vh",
              overflowY: "auto",
              position: "relative",
              textAlign: "center",
              boxShadow: "0 10px 40px rgba(0,0,0,0.8)",
            }}
          >
            <button
              onClick={() => setShowModal(false)}
              style={{
                position: "sticky",
                top: 0,
                float: "right",
                background: "#162b1b",
                border: "1px solid #2ee86b55",
                borderRadius: "50%",
                color: "#e9f2ea",
                width: 28,
                height: 28,
                fontSize: 15,
                fontWeight: 700,
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                zIndex: 20,
              }}
            >
              ✕
            </button>

            {!paid ? (
              <>
                <div style={{ fontSize: 11.5, color: "#2ee86b", fontWeight: 700, textTransform: "uppercase" }}>Demo only · Do not send money</div>
                <h3 style={{ margin: "2px 0 6px", fontSize: 19 }}>Activate {modalPlan.name}</h3>
                <div style={{ fontSize: 26, fontWeight: 900, color: "#2ee86b", marginBottom: 10 }}>{modalPlan.price}</div>

                <div style={{ background: "#070e09", border: "1.5px solid #2ee86b44", borderRadius: 12, padding: "12px", marginBottom: 14, textAlign: "center" }}>
                  <div style={{ display: "inline-block", background: "#f0f4f8", padding: 6, borderRadius: 12, marginBottom: 8, maxWidth: 190, width: "100%" }}>
                    <img src="/ahmad-upi-qr.jpg" alt="Ahmad Khan Google Pay QR Code" style={{ width: "100%", maxHeight: 200, objectFit: "contain", display: "block", borderRadius: 8 }} />
                  </div>
                  
                  <div>
                    <span style={{ display: "inline-block", background: "#102113", color: "#2ee86b", padding: "4px 10px", borderRadius: 6, fontSize: 12, border: "1px solid #2ee86b55", fontWeight: 700 }}>
                      ahmadkhankhan6840-1@okaxis
                    </span>
                  </div>
                </div>

                <button onClick={handlePayment} style={{ ...actionBtn, width: "100%", padding: "12px 0", fontSize: 14, background: "#2ee86b", color: "#04140a" }}>
                  ✓ Pay {modalPlan.price} & Activate Dashboard
                </button>
                <div style={{ fontSize: 11, color: "#6e8773", marginTop: 8 }}>
                  Preview only · Click outside to close
                </div>
              </>
            ) : (
              <div style={{ padding: "20px 0" }}>
                <div style={{ fontSize: 44, marginBottom: 8 }}>🎉</div>
                <h3 style={{ color: "#2ee86b", margin: "0 0 6px" }}>Payment Successful!</h3>
                <p style={{ color: "#9db3a0", fontSize: 14 }}>Dashboard par le ja rahe hain…</p>
              </div>
            )}
          </div>
        </div>
      )}
      {/* ── FOOTER ── */}
      <footer style={{ borderTop: "1px solid #1a281e", padding: "40px 20px", marginTop: 60, background: "#050a06" }}>
        <div style={{ maxWidth: 1140, margin: "0 auto", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 20 }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 16, fontWeight: 800, marginBottom: 8 }}>
              <span style={{ fontSize: 20 }}>🦜</span>
              <span>Rev<span style={{ color: "#2ee86b" }}>.perakit.ai</span></span>
            </div>
            <p style={{ margin: 0, fontSize: 13, color: "#6e8773", maxWidth: 500, lineHeight: 1.6 }}>
              Rev is built for interviews and calls where AI assistance is permitted. Always follow your employer's rules.<br />
              <Link href="/privacy" style={{color:"#68eba1"}}>Privacy Policy</Link> · <Link href="/terms" style={{color:"#68eba1"}}>Terms</Link> ·
              <Link href="/dashboard" style={{ color: "#2ee86b", textDecoration: "none" }}>Dashboard</Link> ·{" "}
              <Link href="/session" style={{ color: "#2ee86b", textDecoration: "none" }}>Live Copilot</Link> ·{" "}
              <Link href="/mock" style={{ color: "#2ee86b", textDecoration: "none" }}>Mock Interview</Link>
            </p>
          </div>
          <div style={{ textAlign: "right", fontSize: 13, color: "#6e8773" }}>
            <p style={{ margin: 0 }}>© 2026 Rev.perakit.ai</p>
            <p style={{ margin: "6px 0 0" }}>Made with ❤️ in India 🇮🇳</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

const pricingCard: React.CSSProperties = {
  background: "#0c150e",
  border: "1px solid #1a2a1e",
  borderRadius: 16,
  padding: 24,
  display: "flex",
  flexDirection: "column",
};

const priceUl: React.CSSProperties = {
  listStyle: "none",
  margin: "0 0 20px",
  paddingLeft: 0,
  fontSize: 13,
  color: "#9db3a0",
  lineHeight: 1.8,
  flex: 1,
};

const actionBtn: React.CSSProperties = {
  display: "block",
  width: "100%",
  boxSizing: "border-box",
  fontWeight: 800,
  padding: "11px 18px",
  borderRadius: 8,
  border: "none",
  cursor: "pointer",
  textAlign: "center",
  textDecoration: "none",
  fontSize: 13.5,
  marginTop: "auto",
};

const formLbl: React.CSSProperties = {
  display: "block",
  fontSize: 12.5,
  color: "#9db3a0",
  marginBottom: 6,
  fontWeight: 600,
};

const formInp: React.CSSProperties = {
  width: "100%",
  background: "#060d07",
  border: "1px solid #1a2c1d",
  borderRadius: 8,
  padding: "11px 14px",
  color: "#e9f2ea",
  fontSize: 13.5,
  fontFamily: "inherit",
  boxSizing: "border-box",
};
