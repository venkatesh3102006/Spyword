import { useCountdown } from '../hooks/useCountdown';
import clsx from 'clsx';

export default function CountdownTimer({ endTime, onExpire }) {
  const { timeLeft, formatted } = useCountdown(endTime);

  const urgent = timeLeft !== null && timeLeft <= 30;
  const critical = timeLeft !== null && timeLeft <= 10;

  if (timeLeft === 0 && onExpire) {
    setTimeout(onExpire, 100);
  }

  return (
    <div className={clsx(
      'flex flex-col items-center gap-1 p-4 rounded-xl border transition-all duration-500',
      critical
        ? 'border-red-500/60 bg-red-500/10 animate-pulse'
        : urgent
        ? 'border-spy-gold/40 bg-spy-gold/5'
        : 'border-spy-border bg-spy-card'
    )}>
      <div className={clsx(
        'font-display text-4xl font-bold tracking-wider tabular-nums',
        critical ? 'text-red-400' : urgent ? 'text-spy-gold' : 'text-spy-accent'
      )}>
        {formatted}
      </div>
      <div className="text-spy-muted text-xs font-mono uppercase tracking-widest">
        {timeLeft === 0 ? 'Time\'s Up!' : 'Remaining'}
      </div>

      {/* Progress bar */}
      <div className="w-full h-1 bg-spy-surface rounded-full mt-1 overflow-hidden">
        <div
          className={clsx(
            'h-full rounded-full transition-all duration-1000',
            critical ? 'bg-red-500' : urgent ? 'bg-spy-gold' : 'bg-spy-accent'
          )}
          style={{ width: endTime ? `${Math.max(0, (timeLeft / 180) * 100)}%` : '0%' }}
        />
      </div>
    </div>
  );
}
