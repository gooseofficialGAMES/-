import React, { useState, useEffect, useRef } from 'react';
import { ChatMessage } from '../types';
import { MessageSquare, Send, X, Bot } from 'lucide-react';
import { sounds } from '../utils/audio';

interface Props {
  messages: ChatMessage[];
  onSendMessage: (text: string) => void;
  onTriggerEmote: (emote: string) => void;
}

export const ChatBox: React.FC<Props> = ({ messages, onSendMessage, onTriggerEmote }) => {
  const [isOpen, setIsOpen] = useState(true);
  const [inputText, setInputText] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    sounds.playStep();
    const text = inputText.trim();

    // Check for emote command
    if (text.startsWith('/e ') || text.startsWith('/emote ')) {
      const emoteName = text.replace(/^\/(e|emote)\s+/, '').toLowerCase();
      if (['dance', 'wave', 'backflip', 'flip', 'cheer'].includes(emoteName)) {
        onTriggerEmote(emoteName === 'flip' ? 'backflip' : emoteName);
      }
    }

    onSendMessage(text);
    setInputText('');
  };

  return (
    <div className="flex flex-col select-none">
      {/* Toggle button if closed */}
      {!isOpen && (
        <button
          onClick={() => {
            sounds.playStep();
            setIsOpen(true);
          }}
          className="p-3 rounded-2xl bg-[#0f172a]/85 backdrop-blur-md border-2 border-white/20 text-white shadow-[0_4px_0_rgba(0,0,0,0.4)] hover:bg-[#1e1b4b] transition-all flex items-center gap-2 cursor-pointer font-black"
        >
          <MessageSquare className="w-4 h-4 text-yellow-400" />
          <span className="text-xs uppercase">Чат</span>
        </button>
      )}

      {/* Chat Window */}
      {isOpen && (
        <div className="w-72 sm:w-80 bg-[#0f172a]/90 backdrop-blur-md rounded-2xl border-2 border-white/20 shadow-[0_10px_25px_rgba(0,0,0,0.5)] overflow-hidden flex flex-col">
          <div className="flex items-center justify-between px-3.5 py-2.5 border-b-2 border-white/10 bg-[#1e1b4b]/80 text-xs font-black text-white">
            <div className="flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-yellow-400" />
              <span className="uppercase tracking-wider">Игровой Чат</span>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="p-1 rounded-lg text-indigo-200 hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Messages list */}
          <div className="h-36 sm:h-44 overflow-y-auto p-3 space-y-1.5 text-xs">
            {messages.map((m) => (
              <div key={m.id} className="leading-tight break-words">
                {m.isSystem ? (
                  <span className="text-yellow-400 font-black">[Система]: {m.text}</span>
                ) : (
                  <>
                    <span
                      className={`font-black ${
                        m.isGuest ? 'text-cyan-400' : 'text-emerald-400'
                      }`}
                    >
                      {m.sender}:{' '}
                    </span>
                    <span className="text-slate-100 font-medium">{m.text}</span>
                  </>
                )}
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick command hints */}
          <div className="px-3 py-1 bg-[#1e1b4b]/60 border-t border-white/10 flex items-center gap-1.5 overflow-x-auto scrollbar-none text-[10px] text-indigo-200 font-bold">
            <span className="text-indigo-400 shrink-0">Эмоции:</span>
            <button
              onClick={() => onTriggerEmote('dance')}
              className="hover:text-yellow-400 hover:underline shrink-0 cursor-pointer"
            >
              /e dance
            </button>
            <button
              onClick={() => onTriggerEmote('wave')}
              className="hover:text-yellow-400 hover:underline shrink-0 cursor-pointer"
            >
              /e wave
            </button>
            <button
              onClick={() => onTriggerEmote('backflip')}
              className="hover:text-yellow-400 hover:underline shrink-0 cursor-pointer"
            >
              /e flip
            </button>
            <button
              onClick={() => onTriggerEmote('cheer')}
              className="hover:text-yellow-400 hover:underline shrink-0 cursor-pointer"
            >
              /e cheer
            </button>
          </div>

          {/* Input form */}
          <form onSubmit={handleSubmit} className="p-2 border-t-2 border-white/10 flex items-center gap-2 bg-[#0f172a]">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Напиши сообщение или /e dance..."
              className="flex-1 bg-[#1e1b4b] border-2 border-white/15 rounded-xl px-3 py-1.5 text-xs text-white placeholder-indigo-300 outline-none focus:border-yellow-400"
            />
            <button
              type="submit"
              className="p-2 bg-yellow-400 hover:bg-yellow-300 rounded-xl text-slate-950 shadow-[0_2px_0_#ca8a04] active:translate-y-[1px] transition-all cursor-pointer font-black"
            >
              <Send className="w-3.5 h-3.5 fill-slate-950" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
