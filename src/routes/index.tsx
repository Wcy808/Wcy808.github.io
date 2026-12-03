import { Link, createFileRoute } from "@tanstack/react-router";
import { projects, profile, ui } from "../content";
import { useLang } from "../langContext";
import { GithubIcon, SideShell } from "../sideShell";
import { SectionHead } from "../sectionHead";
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

      <SectionHead index="01" title={t.sections.projects} sub={t.sections.projectsSub} />
      {projects.map((p) => {
        const c = p[lang];
        return (
          <article className="article homeProject" key={p.id}>
            <h3 className="postTitle">
              <a href={p.github} target="_blank" rel="noreferrer">
                <TextAnimate as="span">{c.name}</TextAnimate>
              </a>
              {p.stars && <span className="starBadge">★ {p.stars}</span>}
            </h3>
            <div className="meta">
              <TextAnimate as="span">{c.tagline}</TextAnimate>
            </div>
            <div className="chipRow">
              {p.tags.map((tag) => (
                <span className="chip" key={tag}>
                  {tag}
                </span>
              ))}
            </div>
            <div className="articleLinks">
              <a href={p.github} target="_blank" rel="noreferrer">
                <GithubIcon />
                {t.project.github}
              </a>
              {p.site && (
                <a href={p.site} target="_blank" rel="noreferrer">
                  {t.project.site} ↗
                </a>
              )}
            </div>
          </article>
        );
      })}

      <SectionHead index="02" title={t.sections.skills} />
      <div className="skillBlock">
        {t.skillGroups.map((g) => (
          <p className="skillGroup" key={g.label}>
            <span className="skillLabel">{g.label}</span>
            <span className="chipRow">
              {g.items.map((item) => (
                <span className="chip" key={item}>
                  {item}
                </span>
              ))}
            </span>
          </p>
        ))}
      </div>

      <div className="ctaFrame">
        <p>{t.contact.text}</p>
        <a className="navStamp" href={profile.github} target="_blank" rel="noreferrer">
          <span>{t.contact.button} ↗</span>
        </a>
      </div>
    </SideShell>
  );
}
