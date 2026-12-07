/** Une ligne de paroles synchronisée. Les temps sont en secondes. */
export interface LyricLine {
  time: number;
  text: string;
}

export interface Lyrics {
  lines: LyricLine[];
  title?: string;
  artist?: string;
  album?: string;
}
