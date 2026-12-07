import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { Session } from '../App';
import { useAudioPlayer } from '../player/useAudioPlayer';
import { activeLineIndex } from '../player/sync';
import { LyricsView } from './LyricsView';
import { formatTime } from './format';

export function PlayerScreen({ session, onClose }: { session: Session; onClose: () => void }) {
  const player = useAudioPlayer(session.audioUrl);
  const [showLyrics, setShowLyrics] = useState(true);
  const [lyricsOffset, setLyricsOffset] = useState(0); // s ; positif = paroles plus tôt
  const [controlsVisible, setControlsVisible] = useState(true);
  const hideTimer = useRef<number>(0);
  const rootRef = useRef<HTMLDivElement>(null);

  const lines = session.lyrics?.lines ?? [];
  const active = useMemo(
    () => activeLineIndex(lines, player.currentTime + lyricsOffset),
    [lines, player.currentTime, lyricsOffset],
  );

  // Les commandes se masquent après 3 s d'inactivité pendant la lecture.
  const poke = useCallback(() => {
    setControlsVisible(true);
    window.clearTimeout(hideTimer.current);
    hideTimer.current = window.setTimeout(() => setControlsVisible(false), 3000);
  }, []);
  useEffect(() => {
    if (!player.playing) {
      window.clearTimeout(hideTimer.current);
      setControlsVisible(true);
    } else poke();
  }, [player.playing, poke]);

  const toggleFullscreen = useCallback(() => {
    if (document.fullscreenElement) document.exitFullscreen();
    else rootRef.current?.requestFullscreen?.().catch(() => {});
  }, []);

  // Ref pour ne pas réabonner le clavier à chaque image.
  const playerRef = useRef(player);
  playerRef.current = player;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).tagName === 'INPUT' && e.key !== ' ') return;
      const player = playerRef.current;
      poke();
      switch (e.key) {
        case ' ': e.preventDefault(); player.toggle(); break;
        case 'ArrowLeft': player.skip(-5); break;
        case 'ArrowRight': player.skip(5); break;
        case 'ArrowUp': e.preventDefault(); player.setVolume(player.volume + 0.05); break;
        case 'ArrowDown': e.preventDefault(); player.setVolume(player.volume - 0.05); break;
        case 'h': case 'H': setShowLyrics((v) => !v); break;
        case 'f': case 'F': toggleFullscreen(); break;
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [poke, toggleFullscreen]);

  const hasLyrics = lines.length > 0;

  return (
    <div
      ref={rootRef}
      className={`player ${controlsVisible ? '' : 'idle'}`}
      onMouseMove={poke}
      onTouchStart={poke}
    >
      <header className="player-top">
        <button className="icon" onClick={onClose} title="Retour">←</button>
        <div className="song-info">
          <strong>{session.title}</strong>
          {session.artist && <span className="muted">{session.artist}</span>}
        </div>
        <button className="icon" onClick={toggleFullscreen} title="Plein écran (F)">⛶</button>
      </header>

      <section className="stage" onClick={(e) => { if (e.target === e.currentTarget) player.toggle(); }}>
        {!hasLyrics ? (
          <p className="stage-message">Pas de paroles pour cette chanson</p>
        ) : showLyrics ? (
          <LyricsView lines={lines} active={active} onLineClick={(t) => player.seek(t - lyricsOffset)} />
        ) : (
          <p className="stage-message">Paroles masquées</p>
        )}
      </section>

      {player.error && <p className="error center">{player.error}</p>}

      <footer className="controls">
        <div className="timeline">
          <span>{formatTime(player.currentTime)}</span>
          <input
            type="range"
            min={0}
            max={player.duration || 0}
            step={0.1}
            value={player.currentTime}
            onChange={(e) => player.seek(Number(e.target.value))}
            aria-label="Position"
          />
          <span>{formatTime(player.duration)}</span>
        </div>

        <div className="buttons">
          <div className="group">
            <button onClick={() => setShowLyrics((v) => !v)} disabled={!hasLyrics} title="Masquer/afficher les paroles (H)">
              {showLyrics ? 'Masquer paroles' : 'Afficher paroles'}
            </button>
          </div>

          <div className="group main">
            <button className="icon" onClick={() => player.skip(-10)} title="Reculer de 10 s">−10</button>
            <button className="play" onClick={player.toggle} title="Lecture/pause (Espace)">
              {player.playing ? '❚❚' : '▶'}
            </button>
            <button className="icon" onClick={() => player.skip(10)} title="Avancer de 10 s">+10</button>
          </div>

          <div className="group">
            <label className="volume" title="Volume (↑/↓)">
              🔊
              <input type="range" min={0} max={1} step={0.01} value={player.volume}
                onChange={(e) => player.setVolume(Number(e.target.value))} aria-label="Volume" />
            </label>
          </div>
        </div>

        {hasLyrics && (
          <div className="offset">
            <span className="muted">Décalage paroles</span>
            <button onClick={() => setLyricsOffset((o) => +(o - 0.1).toFixed(1))}>− 0,1 s</button>
            <span className="offset-value">{lyricsOffset > 0 ? '+' : ''}{lyricsOffset.toFixed(1).replace('.', ',')} s</span>
            <button onClick={() => setLyricsOffset((o) => +(o + 0.1).toFixed(1))}>+ 0,1 s</button>
          </div>
        )}
      </footer>
    </div>
  );
}
