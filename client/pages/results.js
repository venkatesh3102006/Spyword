import { useEffect } from 'react';
import { useRouter } from 'next/router';
import { useGame } from '../hooks/useGame';
import Layout from '../components/Layout';
import Head from 'next/head';
import clsx from 'clsx';

export default function Results() {
  const router = useRouter();
  const { room: roomCode } = router.query;
  const { room, socketId, isHost, myRole, results, nextRound } = useGame();

  useEffect(() => {
    if (router.isReady && !room && !results) {
      router.push('/');
    }
  }, [router.isReady, room, results]);

  // When lobby resets, go back to lobby
  useEffect(() => {
    if (room?.gameState === 'lobby') {
      router.push(`/lobby?room=${room.roomCode}`);
    }
  }, [room?.gameState]);

  if (!results || !room) {
    return (
      <Layout>
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-spy-muted font-mono text-sm animate-pulse">Loading results...</div>
        </div>
      </Layout>
    );
  }

  const {
    secretWord,
    spyId,
    spyName,
    voteCounts = {},
    mostVotedId,
    spyWasVotedOut,
    winnerTeam,
    spyGuessedCorrectly,
    spyGuess
  } = results;

  const playersWon = winnerTeam === 'players';
  const isSpy = myRole?.isSpy;

  return (
    <Layout>
      <Head><title>Results — SpyWord</title></Head>
      <div className="min-h-screen flex flex-col items-center justify-center px-4 py-12">
        <div className="w-full max-w-lg space-y-6 animate-slide-up">

          {/* Winner banner */}
          <div className={clsx(
            'rounded-2xl border-2 p-8 text-center',
            playersWon
              ? 'bg-spy-green/10 border-spy-green/50 glow-green'
              : 'bg-red-500/10 border-red-500/50 glow-red'
          )}>
            <div className="text-6xl mb-3">
              {playersWon ? '🎉' : '🕵️'}
            </div>
            <h1 className={clsx(
              'font-display text-4xl font-black uppercase tracking-widest',
              playersWon ? 'text-spy-green' : 'text-red-400'
            )}>
              {playersWon ? 'Players Win!' : 'Spy Wins!'}
            </h1>
            <p className="text-spy-text-dim font-body mt-3 text-sm leading-relaxed">
              {spyGuessedCorrectly
                ? `The spy correctly guessed the word "${spyGuess}"!`
                : spyWasVotedOut
                ? `${spyName} was voted out as the spy!`
                : `The spy wasn't caught — the wrong player was voted out!`}
            </p>

            {/* Personal result */}
            <div className={clsx(
              'mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-full border text-sm font-mono',
              (playersWon && !isSpy) || (!playersWon && isSpy)
                ? 'bg-spy-green/10 border-spy-green/30 text-spy-green'
                : 'bg-red-500/10 border-red-500/30 text-red-400'
            )}>
              {(playersWon && !isSpy) || (!playersWon && isSpy)
                ? '✓ You Won!'
                : '✗ You Lost'}
            </div>
          </div>

          {/* Secret word reveal */}
          <div className="card text-center">
            <div className="text-spy-muted text-xs font-mono uppercase tracking-widest mb-2">Secret Word Was</div>
            <div className="font-display text-4xl font-black text-spy-accent text-glow uppercase tracking-widest">
              {secretWord}
            </div>
          </div>

          {/* Spy reveal */}
          <div className="card">
            <div className="text-spy-muted text-xs font-mono uppercase tracking-widest mb-3">The Spy Was</div>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-red-500/20 border border-red-500/40 flex items-center justify-center text-xl font-display font-bold text-red-400">
                {spyName?.charAt(0).toUpperCase()}
              </div>
              <div>
                <div className="font-body font-semibold text-spy-text text-lg">{spyName}</div>
                <div className="text-red-400 text-xs font-mono uppercase tracking-wider">Spy</div>
              </div>
            </div>
          </div>

          {/* Vote breakdown */}
          {Object.keys(voteCounts).length > 0 && (
            <div className="card">
              <div className="text-spy-muted text-xs font-mono uppercase tracking-widest mb-3">Vote Results</div>
              <div className="space-y-2">
                {room.players
                  .sort((a, b) => (voteCounts[b.id] || 0) - (voteCounts[a.id] || 0))
                  .map(player => {
                    const count = voteCounts[player.id] || 0;
                    const pct = room.players.length > 0 ? (count / room.players.length) * 100 : 0;
                    const isEliminated = player.id === mostVotedId;
                    return (
                      <div key={player.id}>
                        <div className="flex items-center justify-between mb-1">
                          <div className="flex items-center gap-2">
                            <span className="font-body text-sm text-spy-text">{player.name}</span>
                            {player.id === spyId && (
                              <span className="text-[10px] font-mono bg-red-500/20 text-red-400 px-1.5 py-0.5 rounded uppercase">Spy</span>
                            )}
                            {player.id === socketId && (
                              <span className="text-[10px] font-mono bg-spy-accent/20 text-spy-accent px-1.5 py-0.5 rounded uppercase">You</span>
                            )}
                          </div>
                          <span className="font-mono text-xs text-spy-muted">{count} vote{count !== 1 ? 's' : ''}</span>
                        </div>
                        <div className="h-1.5 bg-spy-surface rounded-full overflow-hidden">
                          <div
                            className={clsx(
                              'h-full rounded-full transition-all duration-700',
                              isEliminated ? 'bg-red-500' : player.id === spyId ? 'bg-spy-accent' : 'bg-spy-border'
                            )}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-3">
            {isHost && (
              <button
                onClick={() => nextRound(room.roomCode)}
                className="flex-1 btn-primary py-4 text-base"
              >
                🔄 Play Again
              </button>
            )}
            <button
              onClick={() => router.push('/')}
              className={clsx('py-4 text-base', isHost ? 'btn-secondary flex-1' : 'btn-primary w-full')}
            >
              🏠 Home
            </button>
          </div>

          {!isHost && (
            <div className="text-center text-spy-muted font-body text-sm animate-pulse">
              ⏳ Waiting for host to start next round...
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
