import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { profile, ui } from "./content";
import { useLang } from "./langContext";
import CursorGrid from "./cursorGrid";

export function SideShell({ children }: { children: ReactNode }) {
  const { lang, toggle } = useLang();
  const t = ui[lang];
  const t2 = ui[lang === "zh" ? "en" : "zh"];
  const [dark, setDark] = useState(false);
  const [gridPhase, setGridPhase] = useState(0);
  // mobile nav variant: ?mnav=drawer previews the hamburger drawer, default is the sticky bar
  const [menuOpen, setMenuOpen] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    document.documentElement.style.setProperty("--grid-phase", String(gridPhase));
  }, [gridPhase]);

  useEffect(() => {
    document.documentElement.dataset.menu = menuOpen ? "open" : "closed";
    // compensate the scrollbar gutter so locking scroll never shifts the bar
    const gutter = window.innerWidth - document.documentElement.clientWidth;
    document.body.style.overflow = menuOpen ? "hidden" : "";
    document.body.style.paddingRight = menuOpen && gutter > 0 ? `${gutter}px` : "";
    if (!menuOpen) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenuOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      document.body.style.paddingRight = "";
    };
  }, [menuOpen]);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    setDark(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setDark(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  // proportional scale: keep the same composition at any viewport width
  useEffect(() => {
    const setScale = () => {
      const mobile = window.innerWidth < 768;
      document.documentElement.dataset.mobile = mobile ? "true" : "false";
      if (!mobile) setMenuOpen(false);
      const s = mobile ? 1 : Math.min(1, window.innerWidth / 1240);
      document.documentElement.style.setProperty("--s", String(s));
    };
    setScale();
    window.addEventListener("resize", setScale);
    return () => window.removeEventListener("resize", setScale);
  }, []);

  // snap section rules and article separators onto the 36px background grid lines
  useEffect(() => {
    const align = () => {
      const main = document.querySelector("main");
      if (!main) return;
      const s = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--s")) || 1;
      // mobile: drop the top bar's thick rule onto a horizontal grid line
      // and keep the bar's content vertically centered within it
      if (document.documentElement.dataset.mobile === "true") {
        const side = document.querySelector<HTMLElement>(".side");
        if (side) {
          const cs = getComputedStyle(side);
          const h = side.getBoundingClientRect().height;
          const bTarget = Math.round((h + 1) / 36) * 36 - 1;
          const contentH = side.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
          const pad = (bTarget - parseFloat(cs.borderBottomWidth) - contentH) / 2;
          side.style.paddingTop = `${pad}px`;
          side.style.paddingBottom = `${pad}px`;
        }
      }
      const mainTop = (main.getBoundingClientRect().top + window.scrollY) / s;
      main.querySelectorAll<HTMLElement>(".sectionHead, .article").forEach((el) => {
        const isHead = el.classList.contains("sectionHead");
        // heads without a rule (page-opening ones) have no line to snap
        if (isHead && getComputedStyle(el).borderTopWidth === "0px") return;
        const lineY = mainTop + el.offsetTop + (isHead ? 0 : el.offsetHeight);
        const target = isHead
          ? Math.round((lineY + 1) / 36) * 36 - 1
          : Math.round((lineY - 0.5) / 36) * 36 + 0.5;
        const style = getComputedStyle(el);
        if (isHead) el.style.marginTop = `${parseFloat(style.marginTop) + target - lineY}px`;
        else el.style.paddingBottom = `${parseFloat(style.paddingBottom) + target - lineY}px`;
      });
      // phase-shift the background grid with the centered page box: the side
      // column sits 900px (25 cells) from the box edge, so it stays on a line
      const page = document.querySelector<HTMLElement>(".page");
      if (!page) return;
      const pageLeft = page.getBoundingClientRect().left / s;
      setGridPhase(((pageLeft % 36) + 36) % 36);
      // snap the footer dashed rule onto a horizontal grid line
      const footer = document.querySelector<HTMLElement>(".siteFooter");
      if (footer) {
        const fStyle = getComputedStyle(footer);
        const fy = (footer.getBoundingClientRect().top + window.scrollY) / s;
        const fTarget = Math.round((fy + 1) / 36) * 36 - 1;
        if (document.documentElement.dataset.mobile === "true") {
          // pinned (short) pages: bottom padding moves the rule;
          // flowing (long) pages: only margin-top moves it
          const pinned = document.documentElement.scrollHeight <= window.innerHeight + 1;
          if (pinned) {
            footer.style.marginTop = "";
            const padB = parseFloat(fStyle.paddingBottom);
            let delta = fy - fTarget;
            if (padB + delta < 12) delta += 36;
            footer.style.paddingBottom = `${padB + delta}px`;
          } else {
            footer.style.paddingBottom = "";
            footer.style.marginTop = `${parseFloat(fStyle.marginTop) + fTarget - fy}px`;
          }
        } else {
          footer.style.marginTop = `${parseFloat(fStyle.marginTop) + fTarget - fy}px`;
        }
      }
      // menu sheet: snap the stamp column edges and its bottom dashed rule
      if (document.documentElement.dataset.mobile === "true") {
        const ul = document.querySelector<HTMLElement>(".sideNav ul");
        if (ul) {
          const ur = ul.getBoundingClientRect();
          const st = getComputedStyle(ul);
          const tL = Math.round(ur.left / 36) * 36;
          const tR = Math.ceil(ur.right / 36) * 36;
          ul.style.marginLeft = `${parseFloat(st.marginLeft) + (tL - ur.left)}px`;
          ul.style.width = `${tR - tL}px`;
        }
        const foot = document.querySelector<HTMLElement>(".menuFoot");
        if (foot) {
          const my = foot.getBoundingClientRect().top;
          const mTarget = Math.round((my + 1) / 36) * 36 - 1;
          const padT = parseFloat(getComputedStyle(foot).paddingTop);
          let delta = my - mTarget;
          if (padT + delta < 12) delta += 36;
          foot.style.paddingTop = `${padT + delta}px`;
        }
      }
    };
    align();
    window.addEventListener("resize", align);
    // layout can shift after images/webfonts settle: re-snap once stable
    window.addEventListener("load", align);
    document.fonts?.ready?.then(() => align());
    return () => {
      window.removeEventListener("resize", align);
      window.removeEventListener("load", align);
    };
  }, [lang]);

  const ink = dark ? "#ffffff" : "#94a3b8";

  return (
    <div className="siteRoot">
      <CursorGrid
        className="bgCursorGrid"
        cellSize={36}
        offsetX={gridPhase}
        color={ink}
        gridColor={ink}
        highlight="area"
        gridStyle="lines"
        radius={140}
        holdTime={400}
        fadeDuration={800}
        fillOpacity={0.06}
        gridOpacity={0.08}
        maxOpacity={0.4}
        spotlight={0.3}
        clickPulse
      />
      <div className="page">
      <header className="side">
        <Link className="sideTitle" to="/" onClick={() => setMenuOpen(false)}>
          <span className="sideTitleGroup">
            <span className="sideSub">{profile.name}</span>
            <h1>{lang === "zh" ? "个人作品集" : "Portfolio"}</h1>
          </span>
        </Link>
        <div className="sideBarActions">
          <label className="langSwitch langSwitchBar" aria-label="Switch language">
            <input type="checkbox" checked={lang === "en"} onChange={toggle} />
            <span>中</span>
            <span>EN</span>
          </label>
          <button
            className="menuBtn"
            aria-label="Menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(o => !o)}
          >
            <span />
            <span />
            <span />
          </button>
          <button className="menuClose" aria-label="Close" ref={closeRef} onClick={() => setMenuOpen(false)}>
            <svg width="18" height="18" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" fill="none" aria-hidden="true">
              <path d="M4 4l16 16M20 4L4 20" />
            </svg>
          </button>
        </div>
        <div className="sideBottom">
          <CursorGrid
            className="menuGrid"
            cellSize={36}
            color={ink}
            gridColor={ink}
            highlight="area"
            gridStyle="lines"
            radius={140}
            holdTime={400}
            fadeDuration={800}
            fillOpacity={0.06}
            gridOpacity={0.08}
            maxOpacity={0.4}
            spotlight={0.3}
            clickPulse
          />
          <nav className="sideNav">
            <ul onClick={() => setMenuOpen(false)}>
              <li>
                <Link to="/" className="navStamp">
                  <span className="navIndex">01</span>
                  <span className="navLabel">{t.nav.home}</span>
                  <span className="navSub">{t2.nav.home}</span>
                </Link>
              </li>
              <li>
                <Link to="/projects" className="navStamp">
                  <span className="navIndex">02</span>
                  <span className="navLabel">{t.nav.projects}</span>
                  <span className="navSub">{t2.nav.projects}</span>
                </Link>
              </li>
              <li>
                <Link to="/about" className="navStamp">
                  <span className="navIndex">03</span>
                  <span className="navLabel">{t.nav.about}</span>
                  <span className="navSub">{t2.nav.about}</span>
                </Link>
              </li>
              <li>
                <Link to="/contact" className="navStamp">
                  <span className="navIndex">04</span>
                  <span className="navLabel">{t.nav.contact}</span>
                  <span className="navSub">{t2.nav.contact}</span>
                </Link>
              </li>
            </ul>
          </nav>
          <div className="menuFoot">
            <label className="langSwitch langSwitchFoot" aria-label="Switch language">
              <input type="checkbox" checked={lang === "en"} onChange={toggle} />
              <span>中</span>
              <span>EN</span>
            </label>
            <div className="sideSocial">
              <a href={profile.github} target="_blank" rel="noreferrer" title="GitHub">
                <GithubIcon />
              </a>
              <a href="https://x.com/Wcy040808" target="_blank" rel="noreferrer" title="X" aria-label="X">
                <XIcon />
              </a>
              <a href="https://www.instagram.com/wcy040808/" target="_blank" rel="noreferrer" title="Instagram" aria-label="Instagram">
                <InstagramIcon />
              </a>
            </div>
          </div>
        </div>
      </header>

      <main id="top">{children}</main>
      <footer className="siteFooter">
        <p>
          © 2026 {profile.name} · {t.footer.theme}
        </p>
        <p>
          {t.footer.built} ·{" "}
          <a href="https://github.com/Wcy808/Wcy808.github.io" target="_blank" rel="noreferrer">
            {t.footer.source}
          </a>
        </p>
        <div className="footerExtras">
          <div className="sideSocial">
            <a href={profile.github} target="_blank" rel="noreferrer" title="GitHub">
              <GithubIcon />
            </a>
            <a href="https://x.com/Wcy040808" target="_blank" rel="noreferrer" title="X" aria-label="X">
              <XIcon />
            </a>
            <a href="https://www.instagram.com/wcy040808/" target="_blank" rel="noreferrer" title="Instagram" aria-label="Instagram">
              <InstagramIcon />
            </a>
          </div>
        </div>
      </footer>
      </div>
    </div>
  );
}

export function XIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M18.9 1.15h3.68l-8.04 9.19L24 22.85h-7.41l-5.8-7.58-6.64 7.58H.47l8.6-9.83L0 1.15h7.59l5.24 6.93 6.07-6.93Zm-1.29 19.5h2.04L6.49 3.24H4.3l13.31 17.41Z" />
    </svg>
  );
}

export function InstagramIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 2.16c3.2 0 3.58.01 4.85.07 1.17.05 1.8.25 2.23.41.56.22.96.48 1.38.9.42.42.68.82.9 1.38.16.42.36 1.06.41 2.23.06 1.27.07 1.65.07 4.85s-.01 3.58-.07 4.85c-.05 1.17-.25 1.8-.41 2.23-.22.56-.48.96-.9 1.38-.42.42-.82.68-1.38.9-.42.16-1.06.36-2.23.41-1.27.06-1.65.07-4.85.07s-3.58-.01-4.85-.07c-1.17-.05-1.8-.25-2.23-.41a3.72 3.72 0 0 1-1.38-.9 3.72 3.72 0 0 1-.9-1.38c-.16-.42-.36-1.06-.41-2.23-.06-1.27-.07-1.65-.07-4.85s.01-3.58.07-4.85c.05-1.17.25-1.8.41-2.23.22-.56.48-.96.9-1.38.42-.42.82-.68 1.38-.9.42-.16 1.06-.36 2.23-.41 1.27-.06 1.65-.07 4.85-.07M12 0C8.74 0 8.33.01 7.05.07 5.78.13 4.9.33 4.14.63c-.79.3-1.46.72-2.13 1.38A5.88 5.88 0 0 0 .63 4.14C.33 4.9.13 5.78.07 7.05.01 8.33 0 8.74 0 12s.01 3.67.07 4.95c.06 1.27.26 2.15.56 2.91.3.79.72 1.46 1.38 2.13a5.88 5.88 0 0 0 2.13 1.38c.76.3 1.64.5 2.91.56C8.33 23.99 8.74 24 12 24s3.67-.01 4.95-.07c1.27-.06 2.15-.26 2.91-.56a5.88 5.88 0 0 0 2.13-1.38 5.88 5.88 0 0 0 1.38-2.13c.3-.76.5-1.64.56-2.91.06-1.28.07-1.69.07-4.95s-.01-3.67-.07-4.95c-.06-1.27-.26-2.15-.56-2.91a5.88 5.88 0 0 0-1.38-2.13A5.88 5.88 0 0 0 19.86.63c-.76-.3-1.64-.5-2.91-.56C15.67.01 15.26 0 12 0Zm0 5.84A6.16 6.16 0 1 0 18.16 12 6.16 6.16 0 0 0 12 5.84ZM12 16a4 4 0 1 1 4-4 4 4 0 0 1-4 4Zm6.41-11.85a1.44 1.44 0 1 0 1.44 1.44 1.44 1.44 0 0 0-1.44-1.44Z" />
    </svg>
  );
}

export function GithubIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
      <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z" />
    </svg>
  );
}