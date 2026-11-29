import { createFileRoute } from "@tanstack/react-router";
import { ui } from "../content";
import { useLang } from "../langContext";
import { SideShell } from "../sideShell";
import { TextAnimate } from "../textAnimate";

export const Route = createFileRoute("/about")({
  component: About,
});

function About() {
  const { lang } = useLang();
  const t = ui[lang];

  return (
    <SideShell>
      <article className="article">
        <TextAnimate as="h2" className="postTitle heroName">
          {t.sections.about}
        </TextAnimate>
        <div className="meta">
          <TextAnimate as="span">{t.hero.role}</TextAnimate>
        </div>
        <div className="prose">
          <TextAnimate as="p">{t.about.p1}</TextAnimate>
          <TextAnimate as="p">{t.about.p2}</TextAnimate>
          {t.skillGroups.map((g) => (
            <div className="skillGroup" key={g.label}>
              <span className="skillLabel">{g.label}</span>
              <TextAnimate as="span" className="skillItems">
                {g.items.join(" / ")}
              </TextAnimate>
            </div>
          ))}
        </div>
      </article>
    </SideShell>
  );
}