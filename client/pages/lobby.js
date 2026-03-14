import { useEffect } from 'react';
import { useRouter } from 'next/router';
import { useGame } from '../hooks/useGame';
import Layout from '../components/Layout';
import PlayerCard from '../components/PlayerCard';
import Head from 'next/head';

export default function Lobby() {
  const router = useRouter();
  const { room: roomCode } = router.query;
  const { room, socketId, isHost, startGame, myRole } = useGame();

  // Redirect to home if no room
  useEffect(() => {
    if (router.isReady && !roomCode) {
      router.push('/');
    }
  }, [router.isReady, roomCode]);

  // Navigate when game starts (role assigned)
  useEffect(() => {
    if (myRole) {
      router.push(`/game?room=${room?.roomCode}`);
    }
  }, [myRole]);

  // If room is in results/voting, redirect
  useEffect(() => {
    if (!room) return;
    if (room.gameState === 'discussion' || room.gameState === 'voting') {
      router.push(`/game?room=${room.roomCode}`);
    }
    if (room.gameState === 'results') {
      router.push(`/results?room=${room.roomCode}`);
    }
  }, [room?.gameState]);

  if (!room) {
    return (
      <Layout>
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-spy-muted font-mono text-sm animate-pulse">Connecting...</div>
        </div>
      </Layout>
    );
  }

  const canStart = isHost && room.players.length >= 3;
  const needMore = room.players.length < 3;

  return (
    <Layout>
      <Head><title>Lobby — SpyWord</title></Head>

      <div className="min-h-screen flex flex-col items-center justify-center px-4 py-12">
        <div className="w-full max-w-lg space-y-6 animate-slide-up">

          {/* Header */}
          <div className="text-center">
            <div className="inline-flex items-center gap-2 mb-2">
              <span className="text-spy-muted font-mono text-xs uppercase tracking-widest">Room Code</span>
            </div>
            <div className="font-display text-6xl font-black text-spy-accent text-glow tracking-[0.3em]">
              {room.roomCode}
            </div>
            <p className="text-spy-text-dim font-body mt-2 text-sm">
              Share this code with your friends
            </p>
          </div>

          {/* Round badge */}
          {room.roundNumber > 1 && (
            <div className="text-center">
              <span className="bg-spy-gold/10 border border-spy-gold/30 text-spy-gold font-mono text-xs px-3 py-1 rounded-full uppercase tracking-wider">
                Round {room.roundNumber}
              </span>
            </div>
          )}

          {/* Players */}
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-sm uppercase tracking-widest text-spy-muted">
                Players
              </h2>
              <span className="font-mono text-xs text-spy-muted">
                {room.players.length}/10
              </span>
            </div>

            <div className="space-y-2">
              {room.players.map(player => (
                <PlayerCard
                  key={player.id}
                  player={player}
                  isMe={player.id === socketId}
                  isHost={player.id === room.host}
                />
              ))}
            </div>

            {/* Waiting indicator */}
            {needMore && (
              <div className="mt-4 p-3 rounded-lg bg-spy-surface border border-spy-border/50 text-center">
                <p className="text-spy-muted font-body text-sm">
                  Need {3 - room.players.length} more player{3 - room.players.length !== 1 ? 's' : ''} to start
                </p>
                <div className="flex justify-center gap-1 mt-2">
                  {Array.from({ length: 3 }).map((_, i) => (
                    <div
                      key={i}
                      className={`w-2 h-2 rounded-full ${i < room.players.length ? 'bg-spy-accent' : 'bg-spy-border'}`}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Start button */}
          {isHost ? (
            <button
              onClick={() => startGame(room.roomCode)}
              disabled={!canStart}
              className={`w-full py-5 text-lg font-display uppercase tracking-widest rounded-xl border transition-all duration-300 ${
                canStart
                  ? 'bg-spy-accent border-spy-accent text-white hover:bg-spy-accent-dim glow-orange hover:scale-[1.02] active:scale-[0.98] cursor-pointer'
                  : 'bg-spy-surface border-spy-border text-spy-muted cursor-not-allowed'
              }`}
            >
              {canStart ? '🚀 Start Game' : `Need ${3 - room.players.length} More Player${3 - room.players.length !== 1 ? 's' : ''}`}
            </button>
          ) : (
            <div className="card text-center py-6">
              <div className="text-spy-muted font-body text-sm animate-pulse">
                ⏳ Waiting for host to start the game...
              </div>
              <div className="text-spy-muted/50 font-mono text-xs mt-2">
                {room.players.find(p => p.id === room.host)?.name} is the host
              </div>
            </div>
          )}

          {/* Back to home */}
          <button
            onClick={() => router.push('/')}
            className="w-full text-spy-muted hover:text-spy-text font-body text-sm uppercase tracking-widest transition-colors py-2"
          >
            ← Leave Room
          </button>
        </div>
      </div>
    </Layout>
  );
}
