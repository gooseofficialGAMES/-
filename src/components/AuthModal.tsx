import React, { useState } from 'react';
import { UserAccount } from '../types';
import { DEFAULT_AVATAR_CONFIG, GUEST_AVATAR_CONFIG } from '../data/shopCatalog';
import { User, Shield, KeyRound, Sparkles, Check, Play, UserCheck, X } from 'lucide-react';
import { sounds } from '../utils/audio';

interface Props {
  currentUser: UserAccount;
  onLogin: (user: UserAccount) => void;
  onClose: () => void;
}

export const AuthModal: React.FC<Props> = ({ currentUser, onLogin, onClose }) => {
  const [mode, setMode] = useState<'register' | 'login' | 'guest'>('register');
  const [username, setUsername] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleGuestLogin = () => {
    sounds.playVictory();
    const guestNumber = Math.floor(1000 + Math.random() * 9000);
    const guestUser: UserAccount = {
      id: `guest_${guestNumber}`,
      username: `Guest_${guestNumber}`,
      displayName: `Guest ${guestNumber}`,
      isGuest: true,
      coins: 350, // Starter bonus coins
      gems: 10,
      level: 1,
      xp: 0,
      avatar: { ...GUEST_AVATAR_CONFIG },
      inventory: ['hat_cap_neon', 'shirt_hoodie'],
      equippedItems: {
        hat: 'hat_cap_neon',
        shirtPattern: 'guest_logo',
      },
      stats: {
        obbyCompletions: 0,
        obbyBestTime: 0,
        arenaKills: 0,
        arenaHighestWave: 1,
        tycoonTotalEarned: 0,
        tycoonLevel: 1,
        playTimeMinutes: 0,
      },
      createdAt: Date.now(),
    };

    onLogin(guestUser);
    onClose();
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim()) {
      setError('Введите имя пользователя');
      return;
    }
    if (password.length < 3) {
      setError('Пароль должен содержать минимум 3 символа');
      return;
    }

    sounds.playVictory();
    const cleanUser = username.trim().replace(/\s+/g, '_');
    const newUser: UserAccount = {
      id: `user_${cleanUser.toLowerCase()}`,
      username: cleanUser,
      displayName: displayName.trim() || cleanUser,
      isGuest: false,
      coins: 800, // VIP registration bonus
      gems: 50,
      level: 1,
      xp: 0,
      avatar: { ...DEFAULT_AVATAR_CONFIG },
      inventory: ['hat_tophat', 'shirt_tuxedo', 'face_cool'],
      equippedItems: {
        hat: 'hat_tophat',
        shirtPattern: 'tuxedo',
        face: 'cool',
      },
      stats: {
        obbyCompletions: 0,
        obbyBestTime: 0,
        arenaKills: 0,
        arenaHighestWave: 1,
        tycoonTotalEarned: 0,
        tycoonLevel: 1,
        playTimeMinutes: 0,
      },
      createdAt: Date.now(),
    };

    onLogin(newUser);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#0f172a]/85 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-[#1e1b4b] border-4 border-white/20 rounded-3xl w-full max-w-md shadow-[0_20px_50px_rgba(0,0,0,0.7)] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b-2 border-white/10 bg-[#0f172a]/80">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-2xl bg-yellow-400 text-slate-950 shadow-[0_4px_0_#ca8a04] font-black">
              <User className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-black text-white tracking-wide uppercase">Вход в BloxVerse</h2>
              <p className="text-xs text-indigo-200">Сохраняй прогресс, скины и рекорды</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-indigo-200 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5">
          {/* Quick Choice Selector */}
          <div className="grid grid-cols-2 gap-2 p-1.5 bg-[#0f172a]/70 rounded-2xl border-2 border-white/10">
            <button
              onClick={() => {
                sounds.playStep();
                setMode('register');
              }}
              className={`py-2 px-3 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                mode === 'register'
                  ? 'bg-yellow-400 text-slate-950 shadow-[0_3px_0_#ca8a04]'
                  : 'text-indigo-200 hover:text-white'
              }`}
            >
              <UserCheck className="w-3.5 h-3.5" />
              Аккаунт (+800 🪙)
            </button>
            <button
              onClick={() => {
                sounds.playStep();
                setMode('guest');
              }}
              className={`py-2 px-3 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                mode === 'guest'
                  ? 'bg-yellow-400 text-slate-950 shadow-[0_3px_0_#ca8a04]'
                  : 'text-indigo-200 hover:text-white'
              }`}
            >
              <Shield className="w-3.5 h-3.5" />
              Войти как Гость
            </button>
          </div>

          {mode === 'guest' ? (
            <div className="space-y-4 text-center py-2">
              <div className="w-16 h-16 rounded-3xl bg-[#0f172a] border-2 border-white/20 mx-auto flex items-center justify-center text-yellow-400 shadow-inner">
                <Shield className="w-8 h-8" />
              </div>
              <div>
                <h3 className="text-base font-black text-white uppercase">Быстрый старт без регистрации</h3>
                <p className="text-xs text-indigo-200 mt-1 leading-relaxed">
                  Ты получишь статус классического Гостя (Guest_XXXX), стартовый скин с кепкой и 350 Блоксов на баланс!
                </p>
              </div>

              <button
                onClick={handleGuestLogin}
                className="w-full py-3.5 px-4 rounded-xl text-sm font-black text-slate-950 bg-yellow-400 hover:bg-yellow-300 shadow-[0_4px_0_#ca8a04] active:translate-y-[2px] active:shadow-none transition-all flex items-center justify-center gap-2 uppercase tracking-wide cursor-pointer"
              >
                <Play className="w-4 h-4 fill-slate-950" />
                Играть как Гость
              </button>
            </div>
          ) : (
            <form onSubmit={handleRegister} className="space-y-4">
              {error && (
                <div className="p-3 rounded-xl bg-red-950/60 border-2 border-red-400/50 text-red-200 text-xs font-bold">
                  {error}
                </div>
              )}

              <div>
                <label className="text-xs font-black text-indigo-200 uppercase tracking-wider block mb-1.5">
                  Никнейм игрока:
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => {
                      setUsername(e.target.value);
                      setError('');
                    }}
                    placeholder="Например: SuperBlox_Pro"
                    className="w-full bg-[#0f172a] border-2 border-white/15 focus:border-yellow-400 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-400 outline-none transition-colors"
                  />
                  <User className="w-4 h-4 text-indigo-300 absolute right-3 top-3.5 pointer-events-none" />
                </div>
              </div>

              <div>
                <label className="text-xs font-black text-indigo-200 uppercase tracking-wider block mb-1.5">
                  Отображаемое имя (необязательно):
                </label>
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Красивое имя в игре"
                  className="w-full bg-[#0f172a] border-2 border-white/15 focus:border-yellow-400 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-400 outline-none transition-colors"
                />
              </div>

              <div>
                <label className="text-xs font-black text-indigo-200 uppercase tracking-wider block mb-1.5">
                  Пароль / PIN-код:
                </label>
                <div className="relative">
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setError('');
                    }}
                    placeholder="Минимум 3 символа"
                    className="w-full bg-[#0f172a] border-2 border-white/15 focus:border-yellow-400 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-400 outline-none transition-colors"
                  />
                  <KeyRound className="w-4 h-4 text-indigo-300 absolute right-3 top-3.5 pointer-events-none" />
                </div>
              </div>

              <div className="p-3 rounded-xl bg-yellow-400/10 border-2 border-yellow-400/30 text-yellow-300 text-xs flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-yellow-400 shrink-0" />
                <span>Бонус за создание аккаунта: <b>+800 Блоксов</b> и стартовый Смокинг!</span>
              </div>

              <button
                type="submit"
                className="w-full py-3.5 px-4 rounded-xl text-sm font-black text-slate-950 bg-yellow-400 hover:bg-yellow-300 shadow-[0_4px_0_#ca8a04] active:translate-y-[2px] active:shadow-none transition-all flex items-center justify-center gap-2 uppercase tracking-wide cursor-pointer"
              >
                <Check className="w-4 h-4" />
                Создать аккаунт и войти
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
