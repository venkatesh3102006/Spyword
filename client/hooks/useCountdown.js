import { useState, useEffect } from 'react';

export function useCountdown(endTime) {
  const [timeLeft, setTimeLeft] = useState(null);

  useEffect(() => {
    if (!endTime) {
      setTimeLeft(null);
      return;
    }

    const calcTime = () => {
      const diff = new Date(endTime) - Date.now();
      return Math.max(0, Math.floor(diff / 1000));
    };

    setTimeLeft(calcTime());

    const interval = setInterval(() => {
      const t = calcTime();
      setTimeLeft(t);
      if (t <= 0) clearInterval(interval);
    }, 1000);

    return () => clearInterval(interval);
  }, [endTime]);

  const minutes = timeLeft !== null ? Math.floor(timeLeft / 60) : null;
  const seconds = timeLeft !== null ? timeLeft % 60 : null;
  const formatted = timeLeft !== null
    ? `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
    : '--:--';

  return { timeLeft, minutes, seconds, formatted };
}
