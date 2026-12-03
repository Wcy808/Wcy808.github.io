import { memo, useRef, type ElementType, type ReactNode } from "react";
import { motion, type Variants } from "motion/react";

type AnimationType =
  | "fadeIn"
  | "blurIn"
  | "blurInUp"
  | "blurInDown"
  | "slideUp"
  | "slideDown"
  | "slideLeft"
  | "slideRight"
  | "scaleUp"
  | "scaleDown";

type ByType = "word" | "character";

interface TextAnimateProps {
  children: ReactNode;
  animation?: AnimationType;
  by?: ByType;
  className?: string;
  segmentClassName?: string;
  delay?: number;
  duration?: number;
  once?: boolean;
  as?: ElementType;
}

const animations: Record<AnimationType, Variants> = {
  fadeIn: { hidden: { opacity: 0 }, visible: { opacity: 1 } },
  blurIn: { hidden: { filter: "blur(10px)", opacity: 0 }, visible: { filter: "blur(0px)", opacity: 1 } },
  blurInUp: { hidden: { filter: "blur(10px)", opacity: 0, y: 20 }, visible: { filter: "blur(0px)", opacity: 1, y: 0 } },
  blurInDown: { hidden: { filter: "blur(10px)", opacity: 0, y: -20 }, visible: { filter: "blur(0px)", opacity: 1, y: 0 } },
  slideUp: { hidden: { y: 20, opacity: 0 }, visible: { y: 0, opacity: 1 } },
  slideDown: { hidden: { y: -20, opacity: 0 }, visible: { y: 0, opacity: 1 } },
  slideLeft: { hidden: { x: 20, opacity: 0 }, visible: { x: 0, opacity: 1 } },
  slideRight: { hidden: { x: -20, opacity: 0 }, visible: { x: 0, opacity: 1 } },
  scaleUp: { hidden: { scale: 0.5, opacity: 0 }, visible: { scale: 1, opacity: 1 } },
  scaleDown: { hidden: { scale: 1.5, opacity: 0 }, visible: { scale: 1, opacity: 1 } },
};

const splitText = (text: string, by: ByType): string[] =>
  by === "character" ? Array.from(text) : text.split(/(\s+)/).filter((s) => s.length > 0);

// ACT: site-wide defaults match the requested effect (blurInUp / character / once);
// character stagger kept small so long CJK paragraphs finish quickly
const TextAnimate = memo(function TextAnimate({
  children,
  animation = "blurInUp",
  by = "character",
  className,
  segmentClassName,
  delay = 0,
  duration = 0.35,
  once = true,
  as: Component = "p",
}: TextAnimateProps) {
  const text = typeof children === "string" ? children : "";
  const segments = splitText(text, by);
  const stagger = by === "character" ? 0.014 : 0.06;
  // entrance animation plays on first mount only; later text swaps (language
  // toggle) replace segments in place instead of replaying hundreds of blurs
  const mountText = useRef(text);
  const replay = mountText.current === text;

  return (
    <Component className={className}>
      {segments.map((segment, index) =>
        replay ? (
          <motion.span
            key={`${segment}-${index}`}
            className={segmentClassName}
            initial="hidden"
            whileInView="visible"
            viewport={{ once }}
            variants={animations[animation]}
            transition={{ duration, delay: delay + index * stagger }}
            style={{ display: "inline-block", whiteSpace: "pre" }}
          >
            {segment}
          </motion.span>
        ) : (
          <span
            key={`${segment}-${index}`}
            className={segmentClassName}
            style={{ display: "inline-block", whiteSpace: "pre" }}
          >
            {segment}
          </span>
        ),
      )}
    </Component>
  );
});

export { TextAnimate };