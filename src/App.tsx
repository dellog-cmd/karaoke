import { useState } from 'react';
import type { Lyrics } from './formats';
import { LoadScreen } from './ui/LoadScreen';
import { PlayerScreen } from './ui/PlayerScreen';

export interface Session {
  audioUrl: string;
  lyrics: Lyrics | null;
  title: string;
  artist: string;
}

export default function App() {
  const [session, setSession] = useState<Session | null>(null);

  return session ? (
    <PlayerScreen session={session} onClose={() => {
        URL.revokeObjectURL(session.audioUrl);
        setSession(null);
      }} />
  ) : (
    <LoadScreen onReady={setSession} />
  );
}
