import { describe, expect, it } from 'vitest';
import { parseLrc } from './lrc';
import { parseSrt } from './srt';
import { activeLineIndex } from '../player/sync';

describe('parseLrc', () => {
  it('lit métadonnées, horodatages multiples et trie', () => {
    const l = parseLrc('﻿[ti:Titre]\n[ar:Artiste]\n[00:12.50]B\n[00:01.00][00:20.000]A\n\n[01:02]C');
    expect(l.title).toBe('Titre');
    expect(l.artist).toBe('Artiste');
    expect(l.lines).toEqual([
      { time: 1, text: 'A' },
      { time: 12.5, text: 'B' },
      { time: 20, text: 'A' },
      { time: 62, text: 'C' },
    ]);
  });
  it('applique offset et ignore les balises mot à mot', () => {
    const l = parseLrc('[offset:500]\n[00:02.00]<00:02.00>Bon<00:02.50>jour');
    expect(l.lines).toEqual([{ time: 1.5, text: 'Bonjour' }]);
  });
  it('garde les lignes vides horodatées (pauses)', () => {
    expect(parseLrc('[00:05.00]').lines).toEqual([{ time: 5, text: '' }]);
  });
});

describe('parseSrt', () => {
  it('lit les blocs', () => {
    const s = parseSrt('1\r\n00:00:01,500 --> 00:00:03,000\r\nLigne <i>un</i>\r\n\r\n2\r\n00:01:00,000 --> 00:01:02,000\r\nDeux\r\nsuite\r\n');
    expect(s.lines).toEqual([
      { time: 1.5, text: 'Ligne un' },
      { time: 60, text: 'Deux suite' },
    ]);
  });
});

describe('activeLineIndex', () => {
  const lines = [{ time: 1, text: 'a' }, { time: 5, text: 'b' }, { time: 9, text: 'c' }];
  it('trouve la ligne courante', () => {
    expect(activeLineIndex(lines, 0)).toBe(-1);
    expect(activeLineIndex(lines, 1)).toBe(0);
    expect(activeLineIndex(lines, 6)).toBe(1);
    expect(activeLineIndex(lines, 100)).toBe(2);
    expect(activeLineIndex([], 3)).toBe(-1);
  });
});
