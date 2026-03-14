import { useState } from 'react';
import { useRouter } from 'next/router';
import { useGame } from '../hooks/useGame';
import Layout from '../components/Layout';
import Head from 'next/head';

export default function Home() {
  const router = useRouter();
  const { createRoom, joinRoom, connecting } = useGame();

  const [mode, setMode] = useState(null); // 'create' | 'join' | 'instructions'
  const [playerName, setPlayerName] = useState('');
  const [roomCode, setRoomCode] = useState('');
  const [localError, setLocalError] = useState('');

  const handleCreate = () => {
    setLocalError('');
    if (!playerName.trim() || playerName.trim().length < 2) {
      setLocalError('Name must be at least 2 characters');
      return;
    }
    createRoom(playerName.trim(), (res) => {
      if (res.error) { setLocalError(res.error); return; }
      router.push(`/lobby?room=${res.room.roomCode}`);
    });
  };

  const handleJoin = () => {
    setLocalError('');
    if (!playerName.trim() || playerName.trim().length < 2) {
      setLocalError('Name must be at least 2 characters');
      return;
    }
    if (!roomCode.trim() || roomCode.trim().length !== 4) {
      setLocalError('Enter a valid 4-digit room code');
      return;
    }
    joinRoom(roomCode.trim(), playerName.trim(), (res) => {
      if (res.error) { setLocalError(res.error); return; }
      router.push(`/lobby?room=${res.room.roomCode}`);
    });
  };

  return (
    <Layout>
      <Head>
        <title>SpyWord — Social Deduction Game</title>
      </Head>

      <div className="min-h-screen flex flex-col items-center justify-center px-4 py-12">
        {/* Logo */}
        <div className="text-center mb-12 animate-fade-in">
          <div className="inline-flex items-center gap-3 mb-4">
            <div className="w-12 h-12 rounded-xl bg-spy-accent/20 border border-spy-accent/40 flex items-center justify-center text-2xl">
              🕵️
            </div>
            <h1 className="font-display text-5xl font-black text-spy-text tracking-tight text-glow">
              SPY<span className="text-spy-accent">WORD</span>
            </h1>
          </div>
          <p className="text-spy-text-dim font-body text-lg tracking-wide">
            Social deduction. One word. One traitor.
          </p>
        </div>

        {/* Main card */}
        <div className="w-full max-w-md animate-slide-up">
          {!mode && (
            <div className="card space-y-4">
              <button
                onClick={() => setMode('create')}
                className="w-full btn-primary py-4 text-base glow-orange"
              >
                🎮 Create Room
              </button>
              <button
                onClick={() => setMode('join')}
                className="w-full btn-secondary py-4 text-base"
              >
                🚪 Join Room
              </button>
              <button
                onClick={() => setMode('instructions')}
                className="w-full text-spy-muted hover:text-spy-text font-body text-sm uppercase tracking-widest transition-colors py-2"
              >
                📖 How to Play
              </button>
            </div>
          )}

          {mode === 'create' && (
            <div className="card space-y-4">
              <div className="flex items-center gap-3 mb-2">
                <button onClick={() => { setMode(null); setLocalError(''); }} className="text-spy-muted hover:text-spy-text transition-colors">←</button>
                <h2 className="font-display text-lg uppercase tracking-widest text-spy-accent">Create Room</h2>
              </div>

              <div>
                <label className="block text-spy-muted text-xs font-mono uppercase tracking-widest mb-2">Your Name</label>
                <input
                  className="input-field"
                  placeholder="Enter your name..."
                  value={playerName}
                  onChange={e => setPlayerName(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleCreate()}
                  maxLength={20}
                  autoFocus
                />
              </div>

              {localError && (
                <p className="text-red-400 text-sm font-body animate-shake">{localError}</p>
              )}

              <button
                onClick={handleCreate}
                disabled={connecting}
                className="w-full btn-primary py-4"
              >
                {connecting ? 'Creating...' : 'Create Room →'}
              </button>
            </div>
          )}

          {mode === 'join' && (
            <div className="card space-y-4">
              <div className="flex items-center gap-3 mb-2">
                <button onClick={() => { setMode(null); setLocalError(''); }} className="text-spy-muted hover:text-spy-text transition-colors">←</button>
                <h2 className="font-display text-lg uppercase tracking-widest text-spy-accent">Join Room</h2>
              </div>

              <div>
                <label className="block text-spy-muted text-xs font-mono uppercase tracking-widest mb-2">Your Name</label>
                <input
                  className="input-field"
                  placeholder="Enter your name..."
                  value={playerName}
                  onChange={e => setPlayerName(e.target.value)}
                  maxLength={20}
                  autoFocus
                />
              </div>

              <div>
                <label className="block text-spy-muted text-xs font-mono uppercase tracking-widest mb-2">Room Code</label>
                <input
                  className="input-field font-display text-2xl tracking-[0.5em] text-center"
                  placeholder="0000"
                  value={roomCode}
                  onChange={e => setRoomCode(e.target.value.replace(/\D/g, '').slice(0, 4))}
                  onKeyDown={e => e.key === 'Enter' && handleJoin()}
                  maxLength={4}
                />
              </div>

              {localError && (
                <p className="text-red-400 text-sm font-body animate-shake">{localError}</p>
              )}

              <button
                onClick={handleJoin}
                disabled={connecting}
                className="w-full btn-primary py-4"
              >
                {connecting ? 'Joining...' : 'Join Room →'}
              </button>
            </div>
          )}

          {mode === 'instructions' && (
            <div className="card space-y-4">
              <div className="flex items-center gap-3 mb-2">
                <button onClick={() => setMode(null)} className="text-spy-muted hover:text-spy-text transition-colors">←</button>
                <h2 className="font-display text-lg uppercase tracking-widest text-spy-accent">How to Play</h2>
              </div>

              <div className="space-y-3 text-spy-text-dim font-body">
                {[
                  { icon: '👥', title: '3–10 Players', desc: 'Get your friends together. One of you will be the spy.' },
                  { icon: '🔤', title: 'Secret Word', desc: 'All players except the spy receive a secret word.' },
                  { icon: '🕵️', title: 'The Spy', desc: 'The spy doesn\'t know the word — and must figure it out by listening.' },
                  { icon: '💬', title: 'Discussion', desc: 'Players discuss the word for 3 minutes without saying it directly.' },
                  { icon: '🗳️', title: 'Vote', desc: 'After discussion, vote for who you think the spy is.' },
                  { icon: '🏆', title: 'Win Conditions', desc: 'Players win if they vote out the spy. Spy wins if the vote is wrong OR they guess the word.' },
                ].map(({ icon, title, desc }) => (
                  <div key={title} className="flex gap-3 p-3 bg-spy-surface rounded-lg border border-spy-border/50">
                    <span className="text-xl flex-shrink-0">{icon}</span>
                    <div>
                      <div className="text-spy-text font-semibold text-sm">{title}</div>
                      <div className="text-xs mt-0.5">{desc}</div>
                    </div>
                  </div>
                ))}
              </div>

              <button onClick={() => setMode(null)} className="w-full btn-primary py-3">
                Got It! Play Now →
              </button>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="mt-8 text-spy-muted text-xs font-mono text-center opacity-40">
          SPYWORD v1.0 — MULTIPLAYER SOCIAL DEDUCTION
        </div>
      </div>
    </Layout>
  );
}
