import {Shell} from "../lib/Shell";
import s from "../site.module.css";
export default function Privacy() {
  return <Shell><article className={s.legal}>
    <div className={s.kicker}>Rev.perakit.ai</div><h1>Privacy Policy</h1>
    <p>This describes the web app maintained by Ahmad Khan. Different hosts of this open-source project may operate their own servers and providers. Use an installation you trust.</p>
    <h2>Local practice</h2>
    <p>Written practice, file reading and keyword matching run on your device. With device saving enabled the browser keeps the role, questions, answers, times and feedback until you delete them from the dashboard or clear site data. A role or question may contain details from your résumé. Saving live notes stores a summary and notes. This browser storage is shared with people who can access your browser profile, even after you sign out.</p>
    <h2>Voice interviews and live sessions</h2>
    <p>Only share information with permission. AI interviews send role, résumé text, job description and responses to the configured gateway. Live sessions may send audio, instructions, transcripts and screen captures. Depending on the enabled tools, Deepgram processes audio, and providers including Groq, Gemini, Cerebras and OpenRouter process text or images. Your browser may use a network speech service to read a question.</p>
    <p>The live gateway can store transcripts, context, timing and generated notes when its database is configured. Those records are separate from dashboard backups. Retention depends on the gateway host and providers. Deleting a dashboard entry does not remove those records. Contact the host about deletion. Leave sensitive or confidential information out of files and answers.</p>
    <h2>Dashboard and storage</h2>
    <p>The dashboard stores reports only on this device. No backup is created by the dashboard. Delete reports individually from history or clear this site's browser data. Signing out does not remove reports. Account and plan controls are prototypes using cookies or local browser storage. Do not enter sensitive data or submit payment details.</p>
    <p>Hosting providers may process technical logs including IP addresses. Clearing local data does not delete server logs or independent gateway records.</p>
    <h2>Contact</h2>
    <p>For access, correction or account deletion on the maintainer’s installation, <a href="https://ahmad-portfolio-ten-psi.vercel.app/#contact">contact Ahmad Khan</a>. Some billing records may need to be kept for legal obligations. Never send passwords, keys or payment credentials.</p>
  </article></Shell>;
}
