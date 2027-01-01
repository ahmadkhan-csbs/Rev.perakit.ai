import {Shell} from "../lib/Shell";
import s from "../site.module.css";
export default function Terms() {
  return <Shell><article className={s.legal}>
    <div className={s.kicker}>Rev.perakit.ai</div><h1>Terms of use</h1>
    <h2>Practice with permission</h2>
    <p>Use Rev.perakit.ai for interview preparation and permitted assistance. Follow assessment rules. Obtain consent from all participants before recording, transcribing, sharing a screen or sending material to providers. Overlays can appear in recordings. Do not upload material you lack permission to share.</p>
    <h2>Feedback and availability</h2>
    <p>Generated questions, coaching and scores can be inaccurate. Keyword comparisons are approximate. No employment outcome or interview result is guaranteed. Provider quotas, fees and outages may apply. Check your answers, export a copy of important reports and keep your login private.</p>
    <h2>Preview features</h2>
    <p>Account and payment controls are demonstrations. Do not send money through this preview or rely on a plan label as proof of payment. Practice locally without a subscription. For questions, <a href="https://ahmad-portfolio-ten-psi.vercel.app/#contact">contact the maintainer</a>.</p>
    <p>Read the <a href="/privacy">Privacy Policy</a> before starting a session.</p>
  </article></Shell>;
}
