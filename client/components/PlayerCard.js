import clsx from 'clsx';

export default function PlayerCard({ player, isMe, isHost, isSpy, showSpy, voteCount, onVote, hasVoted, myVote }) {
  const voted = myVote === player.id;

  return (
    <div className={clsx(
      'relative rounded-xl border p-4 transition-all duration-300',
      isMe
        ? 'bg-spy-accent/10 border-spy-accent/40'
        : 'bg-spy-card border-spy-border hover:border-spy-border/70',
      showSpy && isSpy && 'border-red-500/60 bg-red-500/10',
      onVote && !hasVoted && !isMe && 'cursor-pointer hover:border-spy-accent/50 hover:bg-spy-accent/5 hover:scale-[1.02]',
      voted && 'border-spy-accent/60 bg-spy-accent/10'
    )}
    onClick={() => onVote && !hasVoted && !isMe && onVote(player.id)}
    >
      {/* Header row */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          {/* Avatar */}
          <div className={clsx(
            'w-10 h-10 rounded-lg flex items-center justify-center font-display font-bold text-sm flex-shrink-0',
            showSpy && isSpy
              ? 'bg-red-500/20 text-red-400'
              : isMe
              ? 'bg-spy-accent/20 text-spy-accent'
              : 'bg-spy-surface text-spy-text-dim'
          )}>
            {player.name.charAt(0).toUpperCase()}
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-body font-semibold text-spy-text text-base truncate">
                {player.name}
              </span>
              {isMe && (
                <span className="text-[10px] font-mono bg-spy-accent/20 text-spy-accent px-1.5 py-0.5 rounded uppercase tracking-wider">
                  YOU
                </span>
              )}
              {isHost && (
                <span className="text-[10px] font-mono bg-spy-gold/20 text-spy-gold px-1.5 py-0.5 rounded uppercase tracking-wider">
                  HOST
                </span>
              )}
            </div>
            {showSpy && isSpy && (
              <div className="text-red-400 text-xs font-mono mt-0.5">THE SPY</div>
            )}
          </div>
        </div>

        {/* Right side: vote count / voted indicator */}
        <div className="flex-shrink-0 flex flex-col items-end gap-1">
          {voteCount !== undefined && voteCount > 0 && (
            <div className="flex items-center gap-1">
              <span className="text-spy-muted text-xs font-mono">{voteCount}</span>
              <span className="text-spy-muted text-xs">vote{voteCount !== 1 ? 's' : ''}</span>
            </div>
          )}
          {player.vote && (
            <div className="w-2 h-2 rounded-full bg-spy-green" title="Voted" />
          )}
          {voted && (
            <span className="text-[10px] font-mono text-spy-accent">VOTED</span>
          )}
        </div>
      </div>
    </div>
  );
}
