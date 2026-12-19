import { motion } from 'motion/react';
import { EASE_OUT, MOTION_OFF } from './landingMotion';

/* Whiteboard marker strokes. Each draws itself once when it enters view
   (or on mount for the hero); under reduced motion or ?motion=off they are
   simply there. All are decoration: aria-hidden. */

type Ink = 'red' | 'blue' | 'green' | 'black';

const SHAPES = {
  underline: { viewBox: '0 0 300 24', d: ['M4 15 C 64 6, 150 17, 296 8'] },
  circle: {
    viewBox: '0 0 200 100',
    d: ['M118 7 C 62 1, 10 16, 6 49 C 2 84, 66 97, 120 94 C 172 91, 197 70, 194 45 C 191 19, 150 4, 92 11'],
  },
  arrow: { viewBox: '0 0 120 70', d: ['M8 62 C 40 62, 84 50, 108 14', 'M86 16 L 109 12 L 110 36'] },
  arrowDown: { viewBox: '0 0 70 120', d: ['M14 6 C 16 46, 30 84, 50 110', 'M28 98 L 51 112 L 60 88'] },
  tick: { viewBox: '0 0 40 32', d: ['M4 17 C 8 20, 12 24, 15 28 C 21 18, 28 10, 37 4'] },
  cross: { viewBox: '0 0 40 32', d: ['M8 5 C 16 12, 24 20, 33 28', 'M32 4 C 24 11, 15 20, 7 29'] },
  /* Table ruling */
  rule: { viewBox: '0 0 860 12', d: ['M3 7 C 150 3, 320 9, 480 5 S 760 8, 857 4'] },
  post: { viewBox: '0 0 12 230', d: ['M6 3 C 8 60, 4 120, 7 227'] },
  /* Routes between stops on the board */
  hop: { viewBox: '0 0 120 44', d: ['M6 36 C 24 8, 78 2, 108 28', 'M90 26 L 110 30 L 109 10'] },
  drop: { viewBox: '0 0 80 130', d: ['M16 5 C 62 24, 70 72, 42 120', 'M27 99 L 40 122 L 63 107'] },
  dropRed: { viewBox: '0 0 80 130', d: ['M60 5 C 26 30, 18 76, 38 120', 'M17 106 L 39 122 L 52 98'] },
  sweepLong: { viewBox: '0 0 330 110', d: ['M6 92 C 70 14, 210 2, 316 58', 'M290 64 L 319 60 L 308 32'] },
  sweepLeft: { viewBox: '0 0 190 90', d: ['M184 12 C 130 2, 54 18, 14 74', 'M12 48 L 12 77 L 40 70'] },
  sweepRight: { viewBox: '0 0 190 90', d: ['M6 70 C 46 18, 120 4, 178 40', 'M153 42 L 181 42 L 174 15'] },
} as const;

export function MarkerStroke({
  shape,
  ink = 'red',
  className,
  width = 5,
  delay = 0,
  onLoad = false,
}: {
  shape: keyof typeof SHAPES;
  ink?: Ink;
  className?: string;
  width?: number;
  delay?: number;
  onLoad?: boolean;
}) {
  const { viewBox, d } = SHAPES[shape];
  const trigger = onLoad
    ? { animate: { pathLength: 1, opacity: 1 } }
    : { whileInView: { pathLength: 1, opacity: 1 }, viewport: { once: true, margin: '0px 0px -12% 0px' } };

  return (
    <svg className={`lp-stroke ${className ?? ''}`} data-ink={ink} viewBox={viewBox} preserveAspectRatio="none" aria-hidden="true" focusable="false">
      {d.map((path, i) => (
        <motion.path
          key={path}
          d={path}
          fill="none"
          stroke="currentColor"
          strokeWidth={width}
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={MOTION_OFF ? false : { pathLength: 0, opacity: 0 }}
          {...trigger}
          transition={{
            pathLength: { duration: i === 0 ? 0.7 : 0.25, delay: delay + (i === 0 ? 0 : 0.65), ease: EASE_OUT },
            opacity: { duration: 0.01, delay: delay + (i === 0 ? 0 : 0.65) },
          }}
        />
      ))}
    </svg>
  );
}

/** A round whiteboard magnet holding a printed sheet. */
export function Magnet({ color = 'red', className }: { color?: 'red' | 'blue' | 'green' | 'yellow' | 'black'; className?: string }) {
  return <span className={`lp-magnet ${className ?? ''}`} data-c={color} aria-hidden="true" />;
}
