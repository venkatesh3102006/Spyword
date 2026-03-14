import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { useGame } from '../hooks/useGame';
import Layout from '../components/Layout';
import PlayerCard from '../components/PlayerCard';
import Chat from '../components/Chat';
import CountdownTimer from '../components/CountdownTimer';
import Head from 'next/head';
import clsx from 'clsx';

export default function Game() {
  const router = useRouter();
  const { room: roomCode } = router.query;
  const {
    room, socketId, isHost, myRole, results,
    startDiscussion, startVoting, submitVote, submitSpyGuess
  } = useGame();

  const [roleRevealed, setRoleRevealed] = useState(false);
  const [myVote, setMyVote] = useState(null);
  const [spyGuessInput, setSpyGuessInput] = useState('');
  const [spyGuessSubmitted, setSpyGuessSubmitted] = useState(false);
  const [wordRevealed, setWordRevealed] = useState(false);

  // Redirect if no role assigned yet
  useEffect(() => {
    if (router.isReady && !myRole && !room) {
      router.push('/');
    }
  }, [router.isReady, myRole, room]);

  // Redirect when results are available
  useEffect(() => {
    if (results) {
      router.push(`/results?room=${room?.roomCode || roomCode}`);
    }
  }, [results]);

  // Sync my vote from room state
  useEffect(() => {
    if (room && socketId) {
      const me = room.players.find(p => p.id === socketId);
      if (me?.vote) setMyVote(me.vote);
    }
  }, [room, socketId]);

  if (!room || !myRole) {
    return (
      <Layout>
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-spy-muted font-mono text-sm animate-pulse">Loading game...</div>
        </div>
      </Layout>
    );
  }

  const gameState = room.gameState;
  const isSpy = myRole.isSpy;
  const secretWord = myRole.secretWord;
  const hasVoted = !!myVote;
  const me = room.players.find(p => p.id === socketId);

  const handleVote = (votedForId) => {
    if (hasVoted) return;
    setMyVote(votedForId);
    submitVote(room.roomCode, votedForId);
  };

  const handleSpyGuess = () => {
    if (!spyGuessInput.trim() || spyGuessSubmitted) return;
    setSpyGuessSubmitted(true);
    submitSpyGuess(room.roomCode, spyGuessInput.trim());
  };

  // ── ROLE REVEAL PHASE ────────────────────────────────────
  if (gameState === 'role_reveal') {
    return (
      <Layout>
        <Head><title>Your Role — SpyWord</title></Head>
        <div className="min-h-screen flex flex-col items-center justify-center px-4 py-12">
          <div className="w-full max-w-sm text-center space-y-8 animate-slide-up">

            {!roleRevealed ? (
              <>
                <div className="font-display text-sm uppercase tracking-[0.3em] text-spy-muted mb-2">
                  Your Role
                </div>
                <button
                  onClick={() => setRoleRevealed(true)}
                  className="w-52 h-52 mx-auto rounded-2xl bg-spy-card border-2 border-spy-accent/40 flex flex-col items-center justify-center gap-3 hover:border-spy-accent hover:glow-orange transition-all duration-300 hover:scale-105 active:scale-95 cursor-pointer"
                >
                  <div className="text-5xl">🎴</div>
                  <div className="font-display text-sm uppercase tracking-widest text-spy-muted">
                    Tap to Reveal
                  </div>
                </button>
                <p className="text-spy-muted text-xs font-mono">Make sure no one else is watching!</p>
              </>
            ) : (
              <>
                {isSpy ? (
                  <div className="space-y-6">
                    <div className={clsx(
                      'w-52 h-52 mx-auto rounded-2xl border-2 flex flex-col items-center justify-center gap-3',
                      'bg-red-500/10 border-red-500/60 glow-red'
                    )}>
                      <div className="text-6xl">🕵️</div>
                      <div className="font-display text-sm uppercase tracking-widest text-red-400">You Are</div>
                      <div className="font-display text-2xl font-black text-red-400">THE SPY</div>
                    </div>
                    <div className="card border-red-500/30 bg-red-500/5 text-center">
                      <p className="text-spy-text-dim font-body text-sm leading-relaxed">
                        You don't know the secret word.<br />
                        Listen carefully and try to <span className="text-red-400 font-semibold">blend in</span>.<br />
                        Then guess the word before they catch you!
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-6">
                    <div className={clsx(
                      'w-52 h-52 mx-auto rounded-2xl border-2 flex flex-col items-center justify-center gap-3',
                      wordRevealed
                        ? 'bg-spy-green/10 border-spy-green/60 glow-green'
                        : 'bg-spy-accent/10 border-spy-accent/60 glow-orange'
                    )}>
                      {wordRevealed ? (
                        <>
                          <div className="text-5xl">🔤</div>
                          <div className="font-display text-xs uppercase tracking-widest text-spy-text-dim">Secret Word</div>
                          <div className="font-display text-2xl font-black text-spy-green uppercase tracking-wider">
                            {secretWord}
                          </div>
                        </>
                      ) : (
                        <>
                          <div className="text-5xl">✅</div>
                          <div className="font-display text-sm uppercase tracking-widest text-spy-accent">You're Safe</div>
                          <div className="font-display text-base font-bold text-spy-text">Not the Spy</div>
                          <button
                            onClick={() => setWordRevealed(true)}
                            className="mt-1 text-xs font-mono text-spy-accent underline"
                          >
                            Show Word
                          </button>
                        </>
                      )}
                    </div>
                    {wordRevealed && (
                      <div className="card border-spy-green/30 bg-spy-green/5 text-center">
                        <p className="text-spy-text-dim font-body text-sm leading-relaxed">
                          Discuss the word without saying it directly.<br />
                          Find the spy among you!
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {isHost && (
                  <button
                    onClick={() => startDiscussion(room.roomCode)}
                    className="w-full btn-primary py-4 text-base"
                  >
                    Everyone Ready — Start Discussion →
                  </button>
                )}
                {!isHost && (
                  <div className="text-spy-muted font-body text-sm animate-pulse text-center">
                    ⏳ Waiting for host to start discussion...
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </Layout>
    );
  }

  // ── DISCUSSION PHASE ─────────────────────────────────────
  if (gameState === 'discussion') {
    return (
      <Layout>
        <Head><title>Discussion — SpyWord</title></Head>
        <div className="min-h-screen flex flex-col px-4 py-6 max-w-5xl mx-auto">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="font-display text-xl font-bold uppercase tracking-widest text-spy-text">
                Discussion
              </h1>
              <p className="text-spy-muted text-xs font-mono mt-1">
                Room: <span className="text-spy-accent">{room.roomCode}</span>
              </p>
            </div>

            {/* Role reminder */}
            <div className={clsx(
              'px-4 py-2 rounded-lg border text-center',
              isSpy
                ? 'bg-red-500/10 border-red-500/40 text-red-400'
                : 'bg-spy-accent/10 border-spy-accent/40 text-spy-accent'
            )}>
              <div className="font-display text-xs uppercase tracking-widest">
                {isSpy ? '🕵️ SPY' : '🔤 WORD'}
              </div>
              {!isSpy && (
                <div className="font-display text-sm font-bold mt-0.5">{secretWord}</div>
              )}
            </div>
          </div>

          {/* Timer */}
          <CountdownTimer endTime={room.discussionEndTime} />

          {/* Spy guess area */}
          {isSpy && gameState === 'discussion' && (
            <div className="mt-4 card border-red-500/30 bg-red-500/5">
              <p className="text-red-400 font-mono text-xs uppercase tracking-widest mb-3">Spy Secret Action</p>
              <p className="text-spy-text-dim text-sm font-body mb-3">
                Think you know the word? Guess now to win immediately!
              </p>
              <div className="flex gap-2">
                <input
                  className="input-field flex-1"
                  placeholder="Guess the secret word..."
                  value={spyGuessInput}
                  onChange={e => setSpyGuessInput(e.target.value)}
                  disabled={spyGuessSubmitted}
                  onKeyDown={e => e.key === 'Enter' && handleSpyGuess()}
                />
                <button
                  onClick={handleSpyGuess}
                  disabled={spyGuessSubmitted || !spyGuessInput.trim()}
                  className="btn-primary px-4 whitespace-nowrap"
                >
                  {spyGuessSubmitted ? 'Sent!' : 'Guess'}
                </button>
              </div>
            </div>
          )}

          {/* Main content */}
          <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
            {/* Players */}
            <div className="card">
              <h3 className="font-display text-xs uppercase tracking-widest text-spy-muted mb-3">
                Players — {room.players.length}
              </h3>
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

              {isHost && (
                <button
                  onClick={() => startVoting(room.roomCode)}
                  className="w-full btn-secondary mt-4 text-xs"
                >
                  Skip to Voting →
                </button>
              )}
            </div>

            {/* Chat */}
            <div className="h-[400px] md:h-auto">
              <Chat roomCode={room.roomCode} />
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  // ── VOTING PHASE ─────────────────────────────────────────
  if (gameState === 'voting') {
    const voteMap = {};
    room.players.forEach(p => {
      if (p.vote) voteMap[p.vote] = (voteMap[p.vote] || 0) + 1;
    });
    const totalVotes = room.players.filter(p => p.vote).length;

    return (
      <Layout>
        <Head><title>Voting — SpyWord</title></Head>
        <div className="min-h-screen flex flex-col items-center justify-center px-4 py-12">
          <div className="w-full max-w-md space-y-6 animate-slide-up">

            <div className="text-center">
              <h1 className="font-display text-3xl font-black uppercase tracking-widest text-spy-accent text-glow">
                VOTING
              </h1>
              <p className="text-spy-text-dim font-body mt-2 text-sm">
                {hasVoted
                  ? `You voted. ${totalVotes}/${room.players.length} players have voted.`
                  : 'Click on a player to vote — who is the spy?'}
              </p>
            </div>

            <div className="card space-y-2">
              {room.players
                .filter(p => p.id !== socketId)
                .map(player => (
                  <PlayerCard
                    key={player.id}
                    player={player}
                    isMe={false}
                    isHost={player.id === room.host}
                    voteCount={voteMap[player.id] || 0}
                    onVote={handleVote}
                    hasVoted={hasVoted}
                    myVote={myVote}
                  />
                ))}

              {/* Show self but can't vote for self */}
              {me && (
                <PlayerCard
                  player={me}
                  isMe={true}
                  isHost={me.id === room.host}
                  voteCount={voteMap[me.id] || 0}
                />
              )}
            </div>

            {hasVoted && (
              <div className="text-center text-spy-muted font-body text-sm animate-pulse">
                ⏳ Waiting for all players to vote...
              </div>
            )}

            {/* Role reminder */}
            <div className={clsx(
              'text-center py-3 px-4 rounded-xl border',
              isSpy
                ? 'bg-red-500/10 border-red-500/30 text-red-400'
                : 'bg-spy-surface border-spy-border text-spy-muted'
            )}>
              <span className="font-mono text-xs uppercase tracking-widest">
                {isSpy ? '🕵️ You are the spy — stay calm!' : `🔤 Word: ${secretWord}`}
              </span>
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  // Fallback
  return (
    <Layout>
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-spy-muted font-mono text-sm">Loading...</div>
      </div>
    </Layout>
  );
}
