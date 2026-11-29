import { useEffect, useLayoutEffect, useRef, useState, type ElementType } from "react";
import { animate, motion, useInView, useMotionValue, useTransform } from "motion/react";

interface TypingAnimationProps {
  children: string;
  className?: string;
  /** ms per character */
  duration?: number;
  /** ms before starting */
  delay?: number;
  as?: ElementType;
  startOnView?: boolean;
  loop?: boolean;
  holdDelay?: number;
  showCursor?: boolean;
  blinkCursor?: boolean;
  cursorStyle?: "line" | "block" | "underscore";
}

const useIsomorphicLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

// ACT: SSR renders the full text (SEO / no-JS safe); a layout effect resets it
// before first client paint so the typing starts clean without a flash
const TypingAnimation = function TypingAnimation({
  children,
  className,
  duration = 20,
  delay = 0,
  as: Component = "span",
  startOnView = false,
  loop = false,
  holdDelay = 1000,
  showCursor = true,
  blinkCursor = true,
  cursorStyle = "line",
}: TypingAnimationProps) {
  const count = useMotionValue(0);
  const rounded = useTransform(count, (v) => Math.round(v));
  const [display, setDisplay] = useState(children);
  const [done, setDone] = useState(false);
  const ref = useRef<HTMLElement | null>(null);
  const inView = useInView(ref, { once: true, amount: 0.3 });
  const started = !startOnView || inView;

  useIsomorphicLayoutEffect(() => {
    if (!started) return;
    setDisplay("");
    setDone(false);
    count.set(0);
    const unsub = rounded.on("change", (v) => setDisplay(children.slice(0, v)));
    const controls = animate(count, children.length, {
      duration: (children.length * duration) / 1000,
      delay: delay / 1000,
      ease: "linear",
      onComplete: () => {
        setDone(true);
        if (loop) {
          setTimeout(() => {
            count.set(0);
            setDisplay("");
            setDone(false);
            controls.restart();
          }, holdDelay);
        }
      },
    });
    return () => {
      unsub();
      controls.stop();
    };
  }, [started, children, duration, delay, loop, holdDelay]);

  return (
    <Component ref={ref} className={className}>
      {display}
      {showCursor && (
        <motion.span
          aria-hidden="true"
          style={{
            display: "inline-block",
            marginLeft: 2,
            verticalAlign: "text-bottom",
            background: "currentColor",
            width: cursorStyle === "line" ? 2 : "0.6em",
            height: cursorStyle === "underscore" ? 2 : "1em",
          }}
          animate={blinkCursor && !done ? { opacity: [1, 0, 1] } : { opacity: done ? 0 : 1 }}
          transition={blinkCursor && !done ? { duration: 1, repeat: Infinity, ease: "linear" } : { duration: 0.4 }}
        />
      )}
    </Component>
  );
};

export { TypingAnimation };