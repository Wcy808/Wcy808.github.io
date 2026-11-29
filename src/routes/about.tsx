import { createFileRoute } from "@tanstack/react-router";
import { ui } from "../content";
import { useLang } from "../langContext";
import { SideShell } from "../sideShell";
import { TypingAnimation } from "../typingAnimation";

export const Route = createFileRoute("/about")({
  component: About,
});

function About() {
  const { lang } = useLang();
  const t = ui[lang];

  return (
    <SideShell>
      <article className="article">
        <TypingAnimation as="h2" className="postTitle heroName">
          {t.sections.about}
        </TypingAnimation>
        <div className="meta">
          <TypingAnimation as="span" showCursor={false}>
            {t.hero.role}
          </TypingAnimation>
        </div>
        <div className="prose">
          <TypingAnimation as="p" showCursor={false}>
            {t.about.p1}
          </TypingAnimation>
          <TypingAnimation as="p" showCursor={false}>
            {t.about.p2}
          </TypingAnimation>
          {t.skillGroups.map((g) => (
            <div className="skillGroup" key={g.label}>
              <span className="skillLabel">{g.label}</span>
              <TypingAnimation as="span" className="skillItems" showCursor={false}>
                {g.items.join(" / ")}
              </TypingAnimation>
            </div>
          ))}
        </div>
      </article>
    </SideShell>
  );
}