import '../styles/globals.css';
import { GameProvider } from '../hooks/useGame';

export default function App({ Component, pageProps }) {
  return (
    <GameProvider>
      <Component {...pageProps} />
    </GameProvider>
  );
}
