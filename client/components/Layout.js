import ErrorToast from './ErrorToast';

export default function Layout({ children }) {
  return (
    <div className="min-h-screen bg-spy-bg grid-bg relative overflow-hidden">
      {/* Ambient glow top */}
      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-spy-accent/5 rounded-full blur-[100px] pointer-events-none" />
      {/* Ambient glow bottom */}
      <div className="fixed bottom-0 right-0 w-[400px] h-[400px] bg-blue-900/10 rounded-full blur-[120px] pointer-events-none" />

      <ErrorToast />

      <main className="relative z-10 min-h-screen">
        {children}
      </main>
    </div>
  );
}
