import { Link, createFileRoute } from "@tanstack/react-router";
import { profile, ui } from "../content";
import { useLang } from "../langContext";
import { GithubIcon, SideShell } from "../sideShell";
import { TypingAnimation } from "../typingAnimation";

export const Route = createFileRoute("/")({
  component: Portfolio,
});

function Portfolio() {
  const { lang } = useLang();
  const t = ui[lang];

  return (
    <SideShell>
      <article className="article">
        <div className="heroHead">
          <img className="heroAvatar" src={profile.avatar} alt={profile.name} width={56} height={56} />
          <TypingAnimation as="h2" className="postTitle heroName">
            {profile.name}
          </TypingAnimation>
        </div>
        <div className="meta">
          <TypingAnimation as="span" showCursor={false}>
            {t.hero.role}
          </TypingAnimation>
        </div>
        <div className="prose">
          <TypingAnimation as="p" className="heroTagline" showCursor={false}>
            {t.hero.tagline}
          </TypingAnimation>
          <TypingAnimation as="p" showCursor={false}>
            {t.hero.intro}
          </TypingAnimation>
        </div>
        <div className="heroCta">
          <Link to="/projects">{t.hero.ctaProjects} →</Link>
          <a href={profile.github} target="_blank" rel="noreferrer">
            <GithubIcon />
            {t.hero.ctaGithub} ↗
          </a>
        </div>
      </article>
    </SideShell>
  );
}