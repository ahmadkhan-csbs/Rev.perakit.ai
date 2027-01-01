import { ReactNode } from "react";
import s from "../site.module.css";

export function Shell({children,hideFooter=false}:{children:ReactNode;hideFooter?:boolean}) {
  return <div className={s.page}>
    <header className={s.nav}>
      <a href="/" className={s.logo}><span>R</span>Rev.perakit.ai</a>
      <nav aria-label="Main"><a href="/mock">Practice</a><a href="/session">Live session</a><a href="/dashboard">Dashboard</a></nav>
    </header>
    <main>{children}</main>
    {!hideFooter && <footer className={s.foot}><span>Rev.perakit.ai · Interview practice</span>
      <nav aria-label="Legal"><a href="/privacy">Privacy Policy</a><a href="/terms">Terms</a>
      <a href="https://github.com/ahmadkhan-csbs/Rev.perakit.ai">GitHub ↗</a></nav>
    </footer>}
  </div>;
}
