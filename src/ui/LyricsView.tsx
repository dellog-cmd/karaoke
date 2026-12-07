import { useLayoutEffect, useRef, useState } from 'react';
import type { LyricLine } from '../formats';

interface Props {
  lines: LyricLine[];
  active: number;
  onLineClick: (time: number) => void;
}

/** Paroles plein écran : la ligne en cours est centrée et mise en évidence. */
export function LyricsView({ lines, active, onLineClick }: Props) {
  const viewport = useRef<HTMLDivElement>(null);
  const items = useRef<(HTMLParagraphElement | null)[]>([]);
  const [offset, setOffset] = useState(0);

  useLayoutEffect(() => {
    const update = () => {
      const vp = viewport.current;
      const el = items.current[Math.max(active, 0)];
      if (!vp || !el) return;
      setOffset(vp.clientHeight * 0.42 - (el.offsetTop + el.offsetHeight / 2));
    };
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, [active, lines]);

  return (
    <div className="lyrics" ref={viewport}>
      <div className="lyrics-track" style={{ transform: `translateY(${offset}px)` }}>
        {lines.map((line, i) => {
          const state = i === active ? 'current' : i < active ? 'past' : i === active + 1 ? 'next' : 'future';
          return (
            <p
              key={i}
              ref={(el) => { items.current[i] = el; }}
              className={`line ${state}`}
              onClick={() => onLineClick(line.time)}
            >
              {line.text || '♪'}
            </p>
          );
        })}
      </div>
    </div>
  );
}
