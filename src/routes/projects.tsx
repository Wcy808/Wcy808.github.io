import { createFileRoute } from "@tanstack/react-router";
import { projects, ui, type Lang } from "../content";
import { useLang } from "../langContext";
import { GithubIcon, SideShell } from "../sideShell";
import { TextAnimate } from "../textAnimate";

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
          <TextAnimate as="span">{c.name}</TextAnimate>
        </a>
      </h3>
      <div className="meta">
        <TextAnimate as="span">{c.tagline}</TextAnimate>
        {project.stars && <TextAnimate as="span">{`★ ${project.stars}`}</TextAnimate>}
        <TextAnimate as="span">{project.tags.join(" / ")}</TextAnimate>
      </div>
      <div className="prose">
        <TextAnimate as="p">{c.desc}</TextAnimate>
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
            <TextAnimate as="li" key={h}>
              {h}
            </TextAnimate>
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
      <TextAnimate as="h2" className="sectionTitle">
        {title}
      </TextAnimate>
      {sub && (
        <TextAnimate as="p" className="sectionSub">
          {sub}
        </TextAnimate>
      )}
    </div>
  );
}