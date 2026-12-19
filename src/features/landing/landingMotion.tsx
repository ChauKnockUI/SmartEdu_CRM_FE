import { useEffect, useRef, useState, type ElementType, type ReactNode } from 'react';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import {
  animate,
  motion,
  useInView,
  useReducedMotion,
  useScroll,
  useTransform,
  type Variants,
} from 'motion/react';

/**
 * `?motion=off` renders every entrance in its final state and stops loops:
 * for screenshots, audits and anyone who links the page that way.
 */
export const MOTION_OFF =
  typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('motion') === 'off';

/** Exponential ease-out: confident arrival, no bounce. */
export const EASE_OUT = [0.16, 1, 0.3, 1] as const;

const HEADER_OFFSET = 84;

/* --------------------------------------------------------------------------
   Smooth scroll (Lenis). Off for reduced motion; paused while a modal is open.
   Anchor links (#pricing…) are routed through Lenis with the sticky-header offset.
   -------------------------------------------------------------------------- */
export function useSmoothScroll(paused: boolean) {
  const reduce = useReducedMotion();
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    if (reduce || MOTION_OFF) return;
    const lenis = new Lenis({
      autoRaf: true,
      lerp: 0.09,
      wheelMultiplier: 0.9,
      anchors: { offset: -HEADER_OFFSET },
    });
    lenisRef.current = lenis;
    return () => {
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [reduce]);

  useEffect(() => {
    const lenis = lenisRef.current;
    if (!lenis) return;
    if (paused) lenis.stop();
    else lenis.start();
  }, [paused]);
}

/* --------------------------------------------------------------------------
   RevealText: each line rises out of its own mask. Lines are passed explicitly
   so authored breaks and inline styling survive. The mask is padded so
   Vietnamese stacked diacritics (Ộ, Ữ…) are never clipped.
   -------------------------------------------------------------------------- */
const lineMask = { display: 'block', overflow: 'hidden', paddingBlock: '0.14em', marginBlock: '-0.14em' } as const;
const block = { display: 'block' } as const;

export function RevealText({
  as = 'h2',
  lines,
  className,
  id,
  delay = 0,
  onLoad = false,
}: {
  as?: ElementType;
  lines: ReactNode[];
  className?: string;
  id?: string;
  delay?: number;
  /** Animate on mount (hero) instead of when scrolled into view. */
  onLoad?: boolean;
}) {
  const Tag = as;
  const trigger = onLoad
    ? { animate: 'shown' as const }
    : { whileInView: 'shown' as const, viewport: { once: true, margin: '0px 0px -12% 0px' } };

  return (
    <Tag className={className} id={id}>
      <motion.span style={block} initial={MOTION_OFF ? false : 'hidden'} {...trigger} transition={{ staggerChildren: 0.09, delayChildren: delay }}>
        {lines.map((line, i) => (
          <span key={i} style={lineMask}>
            <motion.span
              style={block}
              variants={{
                hidden: { y: '108%', opacity: 0 },
                shown: { y: '0%', opacity: 1, transition: { duration: 0.9, ease: EASE_OUT } },
              }}
            >
              {line}
            </motion.span>
          </span>
        ))}
      </motion.span>
    </Tag>
  );
}

/* --------------------------------------------------------------------------
   Rise: one element arriving from slight depth (blur + offset). Used for the
   hero sequence, not as a blanket per-section entrance.
   -------------------------------------------------------------------------- */
export function Rise({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <motion.div
      className={className}
      initial={MOTION_OFF ? false : { opacity: 0, y: 18, filter: 'blur(6px)' }}
      animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      transition={{ duration: 0.8, delay, ease: EASE_OUT }}
    >
      {children}
    </motion.div>
  );
}

/* --------------------------------------------------------------------------
   Stagger: a list that arrives as a list (cards, steps, plans). Total delay is
   capped by the small per-item step.
   -------------------------------------------------------------------------- */
const groupVariants: Variants = {
  hidden: {},
  shown: { transition: { staggerChildren: 0.09 } },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 28, filter: 'blur(6px)' },
  shown: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.75, ease: EASE_OUT } },
};

export function StaggerGroup({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <motion.div
      className={className}
      variants={groupVariants}
      initial={MOTION_OFF ? false : 'hidden'}
      whileInView="shown"
      viewport={{ once: true, margin: '0px 0px -10% 0px' }}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({
  children,
  className,
  as = 'div',
  ...rest
}: {
  children: ReactNode;
  className?: string;
  as?: 'div' | 'article' | 'li';
} & Record<`data-${string}`, string | undefined>) {
  const Comp = as === 'article' ? motion.article : as === 'li' ? motion.li : motion.div;
  return (
    <Comp className={className} variants={itemVariants} {...rest}>
      {children}
    </Comp>
  );
}

/* --------------------------------------------------------------------------
   HeroStage: the focal moment. The product window starts laid back in
   perspective and stands up to face the reader as they scroll into it.
   -------------------------------------------------------------------------- */
export function HeroStage({ children, className }: { children: ReactNode; className?: string }) {
  const reduce = useReducedMotion();
  const { scrollY } = useScroll();
  const rotateX = useTransform(scrollY, [0, 560], [16, 0], { clamp: true });
  const scale = useTransform(scrollY, [0, 560], [0.95, 1], { clamp: true });

  return (
    <motion.div
      className={className}
      style={{ perspective: 1800 }}
      initial={MOTION_OFF ? false : { opacity: 0, y: 90 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 1.1, delay: 0.5, ease: EASE_OUT }}
    >
      <motion.div style={reduce || MOTION_OFF ? undefined : { rotateX, scale, transformOrigin: '50% 0%' }}>{children}</motion.div>
    </motion.div>
  );
}

/* --------------------------------------------------------------------------
   CountUp: counts to a sample value once it is on screen. Keeps the source
   string's Vietnamese formatting (1.248 / 185,4 / 03).
   -------------------------------------------------------------------------- */
export function CountUp({ value, className }: { value: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: '0px 0px -10% 0px' });
  const reduce = useReducedMotion();
  const [text, setText] = useState(value);

  const decimalPart = value.includes(',') ? value.split(',')[1] : '';
  const decimals = decimalPart.length;
  const target = Number(value.replace(/\./g, '').replace(',', '.'));
  const pad = value.startsWith('0') && value.length > 1 ? value.length : 0;

  const format = (n: number) => {
    let s = n.toLocaleString('vi-VN', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
    if (pad) s = s.padStart(pad, '0');
    return s;
  };

  useEffect(() => {
    if (!inView || reduce || Number.isNaN(target)) return;
    setText(format(0));
    const controls = animate(0, target, {
      duration: 1.6,
      delay: 0.9,
      ease: EASE_OUT,
      onUpdate: (n) => setText(format(n)),
    });
    return () => controls.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView, reduce, target]);

  return (
    <span ref={ref} className={className} style={{ fontVariantNumeric: 'tabular-nums' }}>
      {text}
    </span>
  );
}

/* --------------------------------------------------------------------------
   Collapse: height auto animation for disclosure content (FAQ).
   -------------------------------------------------------------------------- */
export function Collapse({ open, children }: { open: boolean; children: ReactNode }) {
  return (
    <motion.div
      initial={false}
      animate={open ? { height: 'auto', opacity: 1 } : { height: 0, opacity: 0 }}
      transition={{
        height: { duration: open ? 0.42 : 0.3, ease: EASE_OUT },
        opacity: { duration: open ? 0.3 : 0.15, delay: open ? 0.08 : 0 },
      }}
      style={{ overflow: 'hidden' }}
      aria-hidden={!open}
    >
      {children}
    </motion.div>
  );
}
