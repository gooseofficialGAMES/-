import React, { useState } from 'react';
import { UserAccount, LeaderboardEntry } from '../types';
import { Trophy, Award, Zap, Crosshair, Pickaxe, Flame, Star, X, LogOut, CheckCircle2, User } from 'lucide-react';
import { sounds } from '../utils/audio';

interface Props {
  user: UserAccount;
  onLogout: () => void;
  onClose: () => void;
}

const MOCK_LEADERBOARD: LeaderboardEntry[] = [
  { id: '1', username: 'BloxLegend_99', displayName: '★ BloxLegend ★', isGuest: false, score: 28400, level: 45, badge: 'Dominus Master' },
  { id: '2', username: 'SpeedyParkour', displayName: '⚡ SpeedRunner ⚡', isGuest: false, score: 19800, level: 32, badge: 'Obby God' },
  { id: '3', username: 'LaserNinja', displayName: 'LaserNinja', isGuest: false, score: 14500, level: 27, badge: 'Arena Champ' },
  { id: '4', username: 'Guest_1337', displayName: 'Guest 1337', isGuest: true, score: 11200, level: 19, badge: 'Lucky Guest' },
  { id: '5', username: 'DiamondTycoon', displayName: 'Diamond King', isGuest: false, score: 9800, level: 16, badge: 'Tycoon Tycoonist' },
];

export const ProfileModal: React.FC<Props> = ({ user, onLogout, onClose }) => {
  const [tab, setTab] = useState<'stats' | 'leaderboard' | 'badges'>('stats');

  const badges = [
    {
      id: 'first_step',
      name: 'Первые Шаги',
      desc: 'Войдите в мир BloxVerse',
      unlocked: true,
      icon: Star,
      color: 'text-amber-400',
    },
    {
      id: 'obby_master',
      name: 'Покоритель Обби',
      desc: 'Пройдите Rainbow Obby до конца',
      unlocked: user.stats.obbyCompletions > 0,
      icon: Trophy,
      color: 'text-purple-400',
    },
    {
      id: 'arena_slayer',
      name: 'Гладиатор Арены',
      desc: 'Уничтожьте 10+ ботов в Laser Arena',
      unlocked: user.stats.arenaKills >= 10,
      icon: Crosshair,
      color: 'text-red-400',
    },
    {
      id: 'tycoon_magnate',
      name: 'Шахтер-Олигарх',
      desc: 'Постройте улучшения в Miner Tycoon',
      unlocked: user.stats.tycoonTotalEarned > 200 || user.stats.tycoonLevel > 1,
      icon: Pickaxe,
      color: 'text-emerald-400',
    },
    {
      id: 'fashion_icon',
      name: 'Икона Стиля',
      desc: 'Соберите 3+ предметов в инвентаре',
      unlocked: user.inventory.length >= 3,
      icon: Flame,
      color: 'text-pink-400',
    },
  ];

  return (
    <div className="fixed inset-0 z-50 bg-[#0f172a]/85 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-[#1e1b4b] border-4 border-white/20 rounded-3xl w-full max-w-xl shadow-[0_20px_50px_rgba(0,0,0,0.7)] overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header Banner */}
        <div className="relative bg-gradient-to-r from-indigo-900 via-purple-900 to-indigo-950 p-6 border-b-2 border-white/10">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-xl text-indigo-200 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-yellow-400 flex items-center justify-center text-slate-950 font-black text-2xl shadow-[0_4px_0_#ca8a04]">
              {user.displayName.charAt(0).toUpperCase()}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-black text-white">{user.displayName}</h2>
                {user.isGuest ? (
                  <span className="text-[10px] font-black bg-[#0f172a] text-indigo-200 px-2.5 py-0.5 rounded-full border border-white/20">
                    Гость
                  </span>
                ) : (
                  <span className="text-[10px] font-black bg-yellow-400 text-slate-950 px-2.5 py-0.5 rounded-full flex items-center gap-1 shadow-xs">
                    <CheckCircle2 className="w-3 h-3" /> Проверенный игрок
                  </span>
                )}
              </div>
              <p className="text-xs text-indigo-200 mt-0.5">@{user.username}</p>
              <div className="flex items-center gap-4 mt-2 text-xs font-black text-white">
                <span className="bg-white/10 px-2.5 py-0.5 rounded-lg border border-white/10">Уровень {user.level}</span>
                <span className="text-yellow-400 flex items-center gap-1">🪙 {user.coins.toLocaleString()} Блоксов</span>
              </div>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center border-b-2 border-white/10 bg-[#0f172a]/60 p-2 gap-1.5">
          <button
            onClick={() => {
              sounds.playStep();
              setTab('stats');
            }}
            className={`flex-1 py-2.5 rounded-xl text-xs font-black transition-all cursor-pointer ${
              tab === 'stats' ? 'bg-yellow-400 text-slate-950 shadow-[0_3px_0_#ca8a04]' : 'text-indigo-200 hover:text-white'
            }`}
          >
            Статистика
          </button>
          <button
            onClick={() => {
              sounds.playStep();
              setTab('badges');
            }}
            className={`flex-1 py-2.5 rounded-xl text-xs font-black transition-all cursor-pointer ${
              tab === 'badges' ? 'bg-yellow-400 text-slate-950 shadow-[0_3px_0_#ca8a04]' : 'text-indigo-200 hover:text-white'
            }`}
          >
            Достижения ({badges.filter((b) => b.unlocked).length}/{badges.length})
          </button>
          <button
            onClick={() => {
              sounds.playStep();
              setTab('leaderboard');
            }}
            className={`flex-1 py-2.5 rounded-xl text-xs font-black transition-all cursor-pointer ${
              tab === 'leaderboard' ? 'bg-yellow-400 text-slate-950 shadow-[0_3px_0_#ca8a04]' : 'text-indigo-200 hover:text-white'
            }`}
          >
            Лидеры
          </button>
        </div>

        {/* Tab Content */}
        <div className="p-6 overflow-y-auto max-h-[50vh] space-y-4">
          {tab === 'stats' && (
            <div className="grid grid-cols-2 gap-3">
              <div className="p-4 rounded-2xl bg-[#0f172a]/60 border-2 border-white/10 flex items-center gap-3">
                <div className="p-3 rounded-xl bg-purple-500/20 text-purple-300 border border-purple-500/40">
                  <Trophy className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-xs text-indigo-200 block font-bold">Пройдено Обби:</span>
                  <span className="text-base font-black text-white">{user.stats.obbyCompletions} раз</span>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-[#0f172a]/60 border-2 border-white/10 flex items-center gap-3">
                <div className="p-3 rounded-xl bg-red-500/20 text-red-300 border border-red-500/40">
                  <Crosshair className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-xs text-indigo-200 block font-bold">Уничтожено ботов:</span>
                  <span className="text-base font-black text-white">{user.stats.arenaKills}</span>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-[#0f172a]/60 border-2 border-white/10 flex items-center gap-3">
                <div className="p-3 rounded-xl bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                  <Pickaxe className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-xs text-indigo-200 block font-bold">Доход в Tycoon:</span>
                  <span className="text-base font-black text-white">${user.stats.tycoonTotalEarned}</span>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-[#0f172a]/60 border-2 border-white/10 flex items-center gap-3">
                <div className="p-3 rounded-xl bg-yellow-500/20 text-yellow-300 border border-yellow-500/40">
                  <Award className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-xs text-indigo-200 block font-bold">Инвентарь скинов:</span>
                  <span className="text-base font-black text-white">{user.inventory.length} предм.</span>
                </div>
              </div>
            </div>
          )}

          {tab === 'badges' && (
            <div className="space-y-2.5">
              {badges.map((b) => {
                const Icon = b.icon;
                return (
                  <div
                    key={b.id}
                    className={`p-3.5 rounded-2xl border-2 flex items-center justify-between transition-all ${
                      b.unlocked
                        ? 'bg-[#0f172a]/60 border-white/15 text-white'
                        : 'bg-[#0f172a]/20 border-white/5 opacity-40'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`p-2.5 rounded-xl bg-white/10 ${b.color}`}>
                        <Icon className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="text-xs font-black text-white">{b.name}</h4>
                        <p className="text-[11px] text-indigo-200">{b.desc}</p>
                      </div>
                    </div>
                    {b.unlocked ? (
                      <span className="text-xs font-black text-emerald-300 bg-emerald-500/20 px-3 py-1 rounded-full border border-emerald-400/40">
                        Получено
                      </span>
                    ) : (
                      <span className="text-xs font-bold text-slate-500">Заблокировано</span>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'leaderboard' && (
            <div className="space-y-2">
              {MOCK_LEADERBOARD.map((entry, idx) => (
                <div
                  key={entry.id}
                  className="p-3.5 rounded-2xl bg-[#0f172a]/60 border-2 border-white/10 flex items-center justify-between"
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`w-7 h-7 rounded-xl flex items-center justify-center font-black text-xs ${
                        idx === 0
                          ? 'bg-yellow-400 text-slate-950 shadow-[0_2px_0_#ca8a04]'
                          : idx === 1
                          ? 'bg-slate-200 text-slate-950'
                          : idx === 2
                          ? 'bg-amber-600 text-white'
                          : 'bg-white/10 text-indigo-200'
                      }`}
                    >
                      {idx + 1}
                    </span>
                    <div>
                      <span className="text-xs font-black text-white block">{entry.displayName}</span>
                      <span className="text-[10px] text-indigo-200">Ур. {entry.level} • {entry.badge}</span>
                    </div>
                  </div>
                  <div className="text-xs font-black text-yellow-400">
                    🪙 {entry.score.toLocaleString()}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t-2 border-white/10 bg-[#0f172a]/80 flex items-center justify-between">
          <button
            onClick={() => {
              sounds.playStep();
              onLogout();
              onClose();
            }}
            className="text-xs font-black text-red-400 hover:text-red-300 flex items-center gap-1.5 px-3 py-2 rounded-xl hover:bg-red-500/10 transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            Выйти из аккаунта
          </button>

          <button
            onClick={onClose}
            className="px-6 py-2.5 rounded-xl text-xs font-black text-slate-950 bg-yellow-400 hover:bg-yellow-300 shadow-[0_3px_0_#ca8a04] active:translate-y-[2px] active:shadow-none transition-all cursor-pointer"
          >
            Закрыть
          </button>
        </div>
      </div>
    </div>
  );
};
