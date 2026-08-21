import React from 'react';
import { Sparkles, Hand, RotateCcw, PartyPopper, Smile, X } from 'lucide-react';
import { sounds } from '../utils/audio';

interface Props {
  onSelectEmote: (emote: string) => void;
  onClose: () => void;
}

export const EmotesWheel: React.FC<Props> = ({ onSelectEmote, onClose }) => {
  const emotes = [
    { id: 'dance', name: 'Танец (Dance)', icon: Sparkles, color: 'from-pink-500 to-rose-500' },
    { id: 'wave', name: 'Помахать (Wave)', icon: Hand, color: 'from-cyan-500 to-blue-500' },
    { id: 'backflip', name: 'Сальто (Backflip)', icon: RotateCcw, color: 'from-amber-500 to-orange-500' },
    { id: 'cheer', name: 'Радость (Cheer)', icon: PartyPopper, color: 'from-purple-500 to-indigo-500' },
  ];

  return (
    <div className="fixed inset-0 z-50 bg-[#0f172a]/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-[#1e1b4b] border-4 border-white/20 rounded-3xl p-5 max-w-xs w-full shadow-[0_20px_50px_rgba(0,0,0,0.7)] space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-black text-white flex items-center gap-1.5 uppercase">
            <Smile className="w-4 h-4 text-yellow-400" />
            Эмоции персонажа:
          </h3>
          <button onClick={onClose} className="p-1 text-indigo-200 hover:text-white cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          {emotes.map((e) => {
            const Icon = e.icon;
            return (
              <button
                key={e.id}
                onClick={() => {
                  sounds.playStep();
                  onSelectEmote(e.id);
                  onClose();
                }}
                className="p-3 rounded-2xl bg-[#0f172a]/80 hover:bg-[#0f172a] border-2 border-white/15 hover:border-yellow-400 transition-all flex flex-col items-center justify-center gap-2 group hover:scale-105 cursor-pointer shadow-md"
              >
                <div
                  className={`w-11 h-11 rounded-2xl bg-gradient-to-br ${e.color} text-white flex items-center justify-center shadow-lg group-hover:rotate-12 transition-transform border border-white/20`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <span className="text-xs font-black text-white text-center">{e.name}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
