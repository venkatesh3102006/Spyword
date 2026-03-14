import { useEffect } from 'react';
import { useGame } from '../hooks/useGame';

export default function ErrorToast() {
  const { error, clearError } = useGame();

  useEffect(() => {
    if (error) {
      const t = setTimeout(clearError, 4000);
      return () => clearTimeout(t);
    }
  }, [error, clearError]);

  if (!error) return null;

  return (
    <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 animate-slide-up">
      <div className="bg-red-500/90 backdrop-blur border border-red-400/50 text-white px-6 py-3 rounded-xl font-body flex items-center gap-3 shadow-lg">
        <span className="text-lg">⚠</span>
        <span>{error}</span>
        <button onClick={clearError} className="ml-2 text-white/70 hover:text-white text-xl leading-none">&times;</button>
      </div>
    </div>
  );
}
