import type { Lyrics, LyricLine } from './types';

const TIME_TAG = /\[(\d{1,3}):(\d{1,2})(?:[.:](\d{1,3}))?\]/g;
const META_TAG = /^\[([a-z]+):(.*)\]$/i;
// Balises mot à mot des LRC « enhanced » (<mm:ss.xx>) : ignorées en V1.
const WORD_TAG = /<\d{1,3}:\d{1,2}(?:[.:]\d{1,3})?>/g;

function toSeconds(min: string, sec: string, frac?: string): number {
  const f = frac ? Number(frac) / 10 ** frac.length : 0;
  return Number(min) * 60 + Number(sec) + f;
}

/** Analyse un fichier LRC. Gère plusieurs horodatages par ligne et la balise [offset:]. */
export function parseLrc(source: string): Lyrics {
  const result: Lyrics = { lines: [] };
  const lines: LyricLine[] = [];
  let offsetMs = 0;

  for (const raw of source.replace(/^﻿/, '').split(/\r?\n/)) {
    const line = raw.trim();
    if (!line) continue;

    const times: number[] = [];
    let lastIndex = 0;
    TIME_TAG.lastIndex = 0;
    let m: RegExpExecArray | null;
    while ((m = TIME_TAG.exec(line)) && m.index === lastIndex) {
      times.push(toSeconds(m[1], m[2], m[3]));
      lastIndex = TIME_TAG.lastIndex;
    }

    if (times.length === 0) {
      const meta = META_TAG.exec(line);
      if (meta) {
        const key = meta[1].toLowerCase();
        const value = meta[2].trim();
        if (key === 'ti') result.title = value;
        else if (key === 'ar') result.artist = value;
        else if (key === 'al') result.album = value;
        else if (key === 'offset') offsetMs = Number(value) || 0;
      }
      continue;
    }

    const text = line.slice(lastIndex).replace(WORD_TAG, '').trim();
    for (const t of times) lines.push({ time: t, text });
  }

  // Convention LRC : un offset positif fait apparaître les paroles plus tôt.
  const shift = offsetMs / 1000;
  result.lines = lines
    .map((l) => ({ time: Math.max(0, l.time - shift), text: l.text }))
    .sort((a, b) => a.time - b.time);
  return result;
}
