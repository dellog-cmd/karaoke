import type { Lyrics } from './types';

const TIMING = /(\d{1,2}):(\d{2}):(\d{2})[,.](\d{1,3})\s*-->/;

/** Analyse un fichier SRT : chaque sous-titre devient une ligne (heure de début). */
export function parseSrt(source: string): Lyrics {
  const blocks = source.replace(/^﻿/, '').replace(/\r/g, '').split(/\n{2,}/);
  const lines = [];
  for (const block of blocks) {
    const rows = block.split('\n').filter((r) => r.trim() !== '');
    const idx = rows.findIndex((r) => TIMING.test(r));
    if (idx < 0) continue;
    const m = TIMING.exec(rows[idx])!;
    const time = Number(m[1]) * 3600 + Number(m[2]) * 60 + Number(m[3]) + Number(m[4].padEnd(3, '0')) / 1000;
    const text = rows
      .slice(idx + 1)
      .join(' ')
      .replace(/<[^>]+>/g, '')
      .trim();
    lines.push({ time, text });
  }
  return { lines: lines.sort((a, b) => a.time - b.time) };
}
