import { useRef, useState } from 'react';
import type { Session } from '../App';
import { LYRICS_EXTENSIONS, parseLyricsFile, type Lyrics } from '../formats';
import { createDemoAudio, DEMO_LRC } from '../demo/demo';
import { parseLrc } from '../formats/lrc';

const AUDIO_EXT = ['.mp3', '.wav', '.ogg', '.m4a', '.flac'];
const isAudio = (f: File) => f.type.startsWith('audio/') || AUDIO_EXT.some((e) => f.name.toLowerCase().endsWith(e));
const isLyrics = (f: File) => LYRICS_EXTENSIONS.some((e) => f.name.toLowerCase().endsWith(e));

/** « Artiste - Titre.mp3 » → { artist, title } */
function guessFromName(name: string) {
  const base = name.replace(/\.[^.]+$/, '').replace(/_/g, ' ');
  const parts = base.split(/\s+-\s+/);
  return parts.length >= 2
    ? { artist: parts[0].trim(), title: parts.slice(1).join(' - ').trim() }
    : { artist: '', title: base.trim() };
}

export function LoadScreen({ onReady }: { onReady: (s: Session) => void }) {
  const [audio, setAudio] = useState<File | null>(null);
  const [lyricsFile, setLyricsFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const [busy, setBusy] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const addFiles = (files: FileList | File[]) => {
    setError(null);
    const list = [...files];
    const a = list.find(isAudio);
    const l = list.find(isLyrics);
    if (a) setAudio(a);
    if (l) setLyricsFile(l);
    if (!a && !l) setError('Fichiers non reconnus. Formats acceptés : MP3, WAV, OGG, M4A, FLAC, LRC, SRT.');
  };

  const start = async () => {
    if (!audio) return;
    setBusy(true);
    try {
      let lyrics: Lyrics | null = null;
      if (lyricsFile) lyrics = parseLyricsFile(lyricsFile.name, await lyricsFile.text());
      const guess = guessFromName(audio.name);
      onReady({
        audioUrl: URL.createObjectURL(audio),
        lyrics,
        title: lyrics?.title || guess.title,
        artist: lyrics?.artist || guess.artist,
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
      setBusy(false);
    }
  };

  const startDemo = async () => {
    setBusy(true);
    const blob = await createDemoAudio();
    const lyrics = parseLrc(DEMO_LRC);
    onReady({ audioUrl: URL.createObjectURL(blob), lyrics, title: lyrics.title!, artist: lyrics.artist! });
  };

  return (
    <main className="load">
      <header className="load-header">
        <h1>Karaoké</h1>
        <p className="muted">Version 1 — lecteur MP3 + paroles synchronisées</p>
      </header>

      <div
        className={`dropzone ${dragging ? 'dragging' : ''}`}
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => { e.preventDefault(); setDragging(false); addFiles(e.dataTransfer.files); }}
        onClick={() => inputRef.current?.click()}
        role="button"
        tabIndex={0}
      >
        <p className="dropzone-title">Glissez ici un fichier audio et son fichier de paroles</p>
        <p className="muted">ou touchez pour les choisir (vous pouvez sélectionner les deux en même temps)</p>
        <input
          ref={inputRef}
          type="file"
          multiple
          hidden
          accept={[...AUDIO_EXT, ...LYRICS_EXTENSIONS, 'audio/*'].join(',')}
          onChange={(e) => { if (e.target.files) addFiles(e.target.files); e.target.value = ''; }}
        />
      </div>

      <ul className="picked">
        <li className={audio ? 'ok' : ''}>
          <span>🎵 Audio</span>
          <strong>{audio?.name ?? 'aucun'}</strong>
        </li>
        <li className={lyricsFile ? 'ok' : ''}>
          <span>📝 Paroles (LRC, SRT)</span>
          <strong>{lyricsFile?.name ?? 'aucune — lecture sans paroles'}</strong>
          {lyricsFile && <button className="link" onClick={() => setLyricsFile(null)}>retirer</button>}
        </li>
      </ul>

      {error && <p className="error">{error}</p>}

      <div className="actions">
        <button className="primary" disabled={!audio || busy} onClick={start}>▶ Lancer</button>
        <button disabled={busy} onClick={startDemo}>Essayer la démo</button>
      </div>

      <p className="muted small">Vos fichiers restent sur cet appareil : rien n'est envoyé sur Internet.</p>
    </main>
  );
}
