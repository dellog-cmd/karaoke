import { parseLrc } from './lrc';
import { parseSrt } from './srt';
import type { Lyrics } from './types';

export type { Lyrics, LyricLine } from './types';

export const LYRICS_EXTENSIONS = ['.lrc', '.srt'];

/** Choisit le parseur selon l'extension du fichier. */
export function parseLyricsFile(name: string, content: string): Lyrics {
  const lower = name.toLowerCase();
  if (lower.endsWith('.srt')) return parseSrt(content);
  if (lower.endsWith('.lrc')) return parseLrc(content);
  throw new Error(`Format de paroles non pris en charge : ${name}`);
}
