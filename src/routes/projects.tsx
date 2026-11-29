import { createFileRoute } from "@tanstack/react-router";
import { projects, ui, type Lang } from "../content";
import { useLang } from "../langContext";
import { GithubIcon, SideShell } from "../sideShell";
import { TypingAnimation } from "../typingAnimation";

export const Route = createFileRoute("/projects")({
  component: ProjectsPage,
});

function ProjectsPage() {
  const { lang } = useLang();
  const t = ui[lang];

  return (
    <SideShell>
      <SectionHead index="01" title={t.sections.projects} sub={t.sections.projectsSub} />
      {projects.map((p) => (
        <ProjectArticle key={p.id} project={p} lang={lang} />
      ))}
    </SideShell>
  );
}

function ProjectArticle({ project, lang }: { project: (typeof projects)[number]; lang: Lang }) {
  const t = ui[lang];
  const c = project[lang];

  return (
    <article className="article">
      <h3 className="postTitle">
        <a href={project.github} target="_blank" rel="noreferrer">
          <TypingAnimation as="span">{c.name}</TypingAnimation>
        </a>
      </h3>
      <div className="meta">
        <TypingAnimation as="span" showCursor={false}>
          {c.tagline}
        </TypingAnimation>
        {project.stars && (
          <TypingAnimation as="span" showCursor={false}>{`★ ${project.stars}`}</TypingAnimation>
        )}
        <TypingAnimation as="span" showCursor={false}>
          {project.tags.join(" / ")}
        </TypingAnimation>
      </div>
      <div className="prose">
        <TypingAnimation as="p" showCursor={false}>
          {c.desc}
        </TypingAnimation>
        {"pipeline" in c && (
          <p className="pipeline">
            {c.pipeline.map((step, i) => (
              <span key={step}>
                {step}
                {i < c.pipeline.length - 1 && <span className="pipelineArrow">→</span>}
              </span>
            ))}
          </p>
        )}
        <ul>
          {c.highlights.map((h) => (
            <TypingAnimation as="li" key={h} showCursor={false}>
              {h}
            </TypingAnimation>
          ))}
        </ul>
      </div>
      <div className="articleLinks">
        <a href={project.github} target="_blank" rel="noreferrer">
          <GithubIcon />
          {t.project.github}
        </a>
        {project.site && (
          <a href={project.site} target="_blank" rel="noreferrer">
            {t.project.site} ↗
          </a>
        )}
      </div>
    </article>
  );
}

function SectionHead({ index, title, sub }: { index: string; title: string; sub?: string }) {
  return (
    <div className="sectionHead">
      <span className="sectionIndex">{index}</span>
      <TypingAnimation as="h2" className="sectionTitle">
        {title}
      </TypingAnimation>
      {sub && (
        <TypingAnimation as="p" className="sectionSub" showCursor={false}>
          {sub}
        </TypingAnimation>
      )}
    </div>
  );
}