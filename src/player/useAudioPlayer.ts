import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Lecteur basé sur HTMLAudioElement (V1).
 * Le passage à Web Audio + SoundTouch (tonalité/tempo) se fera à l'étape 5
 * sans changer l'interface exposée ici.
 */
export function useAudioPlayer(src: string | null) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolumeState] = useState(() => Number(localStorage.getItem('volume') ?? 0.9));
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!src) return;
    const audio = new Audio(src);
    audio.preload = 'auto';
    audio.volume = volume;
    audioRef.current = audio;
    setCurrentTime(0);
    setDuration(0);
    setPlaying(false);
    setError(null);

    const onMeta = () => setDuration(audio.duration || 0);
    const onPlay = () => setPlaying(true);
    const onPause = () => setPlaying(false);
    const onError = () => setError('Impossible de lire ce fichier audio.');
    audio.addEventListener('loadedmetadata', onMeta);
    audio.addEventListener('play', onPlay);
    audio.addEventListener('pause', onPause);
    audio.addEventListener('ended', onPause);
    audio.addEventListener('error', onError);

    // Mise à jour fluide du temps pour la synchronisation des paroles.
    let raf = 0;
    const tick = () => {
      setCurrentTime(audio.currentTime);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      audio.pause();
      audio.removeAttribute('src');
      audio.load();
      audioRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [src]);

  const toggle = useCallback(() => {
    const a = audioRef.current;
    if (!a) return;
    if (a.paused) a.play().catch(() => setError('Lecture bloquée par le navigateur.'));
    else a.pause();
  }, []);

  const seek = useCallback((t: number) => {
    const a = audioRef.current;
    if (!a) return;
    a.currentTime = Math.min(Math.max(0, t), a.duration || t);
    setCurrentTime(a.currentTime);
  }, []);

  const skip = useCallback((delta: number) => {
    const a = audioRef.current;
    if (a) seek(a.currentTime + delta);
  }, [seek]);

  const setVolume = useCallback((v: number) => {
    const clamped = Math.min(1, Math.max(0, v));
    if (audioRef.current) audioRef.current.volume = clamped;
    localStorage.setItem('volume', String(clamped));
    setVolumeState(clamped);
  }, []);

  return { playing, currentTime, duration, volume, error, toggle, seek, skip, setVolume };
}
