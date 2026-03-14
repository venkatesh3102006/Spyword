import { useState, useRef, useEffect } from 'react';
import { useGame } from '../hooks/useGame';
import clsx from 'clsx';

export default function Chat({ roomCode }) {
  const { chatMessages, sendChat, socketId } = useGame();
  const [input, setInput] = useState('');
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);

  const handleSend = () => {
    const msg = input.trim();
    if (!msg) return;
    sendChat(roomCode, msg);
    setInput('');
  };

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex flex-col h-full bg-spy-card border border-spy-border rounded-xl overflow-hidden">
      <div className="px-4 py-3 border-b border-spy-border">
        <h3 className="font-display text-xs uppercase tracking-widest text-spy-muted">
          Discussion Chat
        </h3>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-2 min-h-0">
        {chatMessages.length === 0 && (
          <div className="text-spy-muted text-sm font-body text-center mt-4 opacity-50">
            No messages yet. Start discussing!
          </div>
        )}
        {chatMessages.map((msg, i) => (
          <div
            key={i}
            className={clsx(
              'flex flex-col gap-0.5',
              msg.senderId === socketId ? 'items-end' : 'items-start',
              msg.isSystem && 'items-center'
            )}
          >
            {!msg.isSystem && (
              <span className="text-xs font-mono text-spy-muted px-1">
                {msg.senderId === socketId ? 'You' : msg.senderName}
              </span>
            )}
            <div className={clsx(
              'px-3 py-1.5 rounded-lg text-sm font-body max-w-[85%] break-words',
              msg.isSystem
                ? 'bg-spy-accent/10 text-spy-accent text-xs font-mono border border-spy-accent/20'
                : msg.senderId === socketId
                ? 'bg-spy-accent text-white'
                : 'bg-spy-surface text-spy-text border border-spy-border'
            )}>
              {msg.message}
            </div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="p-3 border-t border-spy-border flex gap-2">
        <input
          type="text"
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={handleKey}
          placeholder="Type a message..."
          maxLength={200}
          className="input-field flex-1 text-sm py-2"
        />
        <button
          onClick={handleSend}
          disabled={!input.trim()}
          className="btn-primary px-4 py-2 text-xs"
        >
          Send
        </button>
      </div>
    </div>
  );
}
