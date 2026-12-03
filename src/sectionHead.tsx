import { TextAnimate } from "./textAnimate";

export function SectionHead({ index, title, sub }: { index: string; title: string; sub?: string }) {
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
