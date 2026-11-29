import { Link, createFileRoute } from "@tanstack/react-router";
import { profile, ui } from "../content";
import { useLang } from "../langContext";
import { GithubIcon, SideShell } from "../sideShell";
import { TextAnimate } from "../textAnimate";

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
          <TextAnimate as="h2" className="postTitle heroName">
            {profile.name}
          </TextAnimate>
        </div>
        <div className="meta">
          <TextAnimate as="span">{t.hero.role}</TextAnimate>
        </div>
        <div className="prose">
          <TextAnimate as="p" className="heroTagline">
            {t.hero.tagline}
          </TextAnimate>
          <TextAnimate as="p">{t.hero.intro}</TextAnimate>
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