import React, { useState } from 'react';
import { GameModeId, UserAccount } from '../types';
import {
  Sparkles,
  ShoppingBag,
  Palette,
  User,
  Volume2,
  VolumeX,
  Music,
  RotateCcw,
  Home,
  Heart,
  Trophy,
  Crosshair,
  Pickaxe,
  Coins,
  Shield,
  MessageSquare,
  Smile,
  Compass,
  Menu,
  CheckCircle2,
} from 'lucide-react';
import { sounds } from '../utils/audio';

interface Props {
  user: UserAccount;
  currentMode: GameModeId;
  playerHealth: number;
  playerMaxHealth: number;
  arenaWave: number;
  obbyStage: number;
  tycoonCash: number;
  isMuted: boolean;
  onToggleMute: () => void;
  onToggleBgm: () => void;
  onResetCharacter: () => void;
  onSwitchMode: (mode: GameModeId) => void;
  onOpenShop: () => void;
  onOpenAvatarCustomizer: () => void;
  onOpenProfile: () => void;
  onOpenAuth: () => void;
  onOpenEmotes: () => void;
}

export const GameHUD: React.FC<Props> = ({
  user,
  currentMode,
  playerHealth,
  playerMaxHealth,
  arenaWave,
  obbyStage,
  tycoonCash,
  isMuted,
  onToggleMute,
  onToggleBgm,
  onResetCharacter,
  onSwitchMode,
  onOpenShop,
  onOpenAvatarCustomizer,
  onOpenProfile,
  onOpenAuth,
  onOpenEmotes,
}) => {
  const [showMenuDropdown, setShowMenuDropdown] = useState(false);

  const getModeTitle = (m: GameModeId) => {
    switch (m) {
      case 'lobby':
        return { name: 'Blox Plaza (Лобби)', color: 'text-blue-400', icon: Home };
      case 'obby':
        return { name: 'Rainbow Obby (Паркур)', color: 'text-pink-400', icon: Trophy };
      case 'arena':
        return { name: 'Laser Arena (Выживание)', color: 'text-red-400', icon: Crosshair };
      case 'tycoon':
        return { name: 'Miner Tycoon (База)', color: 'text-emerald-400', icon: Pickaxe };
    }
  };

  const modeInfo = getModeTitle(currentMode);
  const ModeIcon = modeInfo.icon;

  return (
    <div className="absolute inset-0 pointer-events-none z-20 flex flex-col justify-between p-2 sm:p-4 select-none">
      {/* ========================================================
          1. TOP BAR (Vibrant Palette Navigation)
      ======================================================== */}
      <div className="flex items-center justify-between gap-2 flex-wrap pointer-events-auto">
        {/* Left Side: BloxVerse Logo / Main Actions */}
        <div className="flex items-center gap-1.5 bg-[#0f172a]/85 backdrop-blur-md px-3 py-1.5 rounded-2xl border-2 border-white/20 shadow-[0_8px_20px_rgba(0,0,0,0.4)]">
          {/* Blox Logo / Dropdown Button */}
          <div className="relative">
            <button
              onClick={() => {
                sounds.playStep();
                setShowMenuDropdown(!showMenuDropdown);
              }}
              title="Меню игры"
              className="p-2 rounded-xl bg-gradient-to-b from-rose-500 to-red-600 text-white font-black text-sm flex items-center gap-1 shadow-[0_3px_0_#991b1b] hover:brightness-110 active:translate-y-[2px] active:shadow-none transition-all cursor-pointer"
            >
              <div className="w-4 h-4 rounded-sm bg-white rotate-12 flex items-center justify-center shadow-xs">
                <div className="w-1.5 h-1.5 bg-red-600 rounded-xs" />
              </div>
            </button>

            {/* Menu Dropdown */}
            {showMenuDropdown && (
              <div className="absolute top-12 left-0 w-56 bg-[#1e1b4b]/95 backdrop-blur-xl border-2 border-indigo-500/40 rounded-2xl shadow-[0_12px_30px_rgba(0,0,0,0.6)] p-2 space-y-1 z-50 animate-in fade-in zoom-in-95 duration-150">
                <button
                  onClick={() => {
                    sounds.playStep();
                    onSwitchMode('lobby');
                    setShowMenuDropdown(false);
                  }}
                  className="w-full text-left px-3 py-2.5 rounded-xl text-xs font-bold text-white hover:bg-indigo-600/50 flex items-center gap-2.5 transition-colors cursor-pointer"
                >
                  <Home className="w-4 h-4 text-cyan-400" />
                  <span>Вернуться в Лобби</span>
                </button>
                <button
                  onClick={() => {
                    sounds.playStep();
                    onSwitchMode('obby');
                    setShowMenuDropdown(false);
                  }}
                  className="w-full text-left px-3 py-2.5 rounded-xl text-xs font-bold text-white hover:bg-indigo-600/50 flex items-center gap-2.5 transition-colors cursor-pointer"
                >
                  <Trophy className="w-4 h-4 text-pink-400" />
                  <span>Rainbow Sky Obby</span>
                </button>
                <button
                  onClick={() => {
                    sounds.playStep();
                    onSwitchMode('arena');
                    setShowMenuDropdown(false);
                  }}
                  className="w-full text-left px-3 py-2.5 rounded-xl text-xs font-bold text-white hover:bg-indigo-600/50 flex items-center gap-2.5 transition-colors cursor-pointer"
                >
                  <Crosshair className="w-4 h-4 text-rose-400" />
                  <span>Laser Arena Survival</span>
                </button>
                <button
                  onClick={() => {
                    sounds.playStep();
                    onSwitchMode('tycoon');
                    setShowMenuDropdown(false);
                  }}
                  className="w-full text-left px-3 py-2.5 rounded-xl text-xs font-bold text-white hover:bg-indigo-600/50 flex items-center gap-2.5 transition-colors cursor-pointer"
                >
                  <Pickaxe className="w-4 h-4 text-emerald-400" />
                  <span>Blox Miner Tycoon</span>
                </button>
                <div className="border-t border-indigo-800/60 my-1" />
                <button
                  onClick={() => {
                    onResetCharacter();
                    setShowMenuDropdown(false);
                  }}
                  className="w-full text-left px-3 py-2 rounded-xl text-xs font-bold text-rose-300 hover:bg-rose-500/20 flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4 text-rose-400" />
                  <span>Возродить персонажа (OOF)</span>
                </button>
              </div>
            )}
          </div>

          {/* Return to Lobby Button (if inside mode) */}
          {currentMode !== 'lobby' && (
            <button
              onClick={() => {
                sounds.playStep();
                onSwitchMode('lobby');
              }}
              className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-black transition-all flex items-center gap-1.5 shadow-[0_3px_0_#3730a3] active:translate-y-[2px] active:shadow-none cursor-pointer"
            >
              <Home className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">В Лобби</span>
            </button>
          )}

          {/* Emotes quick trigger */}
          <button
            onClick={() => {
              sounds.playStep();
              onOpenEmotes();
            }}
            title="Эмоции"
            className="p-2 rounded-xl text-indigo-200 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <Smile className="w-4 h-4 text-amber-300" />
          </button>

          {/* Audio Sound FX Toggle */}
          <button
            onClick={onToggleMute}
            title={isMuted ? 'Включить звук' : 'Выключить звук'}
            className="p-2 rounded-xl text-indigo-200 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            {isMuted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4 text-cyan-300" />}
          </button>

          {/* BGM Toggle */}
          <button
            onClick={onToggleBgm}
            title="Фоновая музыка"
            className="p-2 rounded-xl text-indigo-200 hover:text-white hover:bg-white/10 transition-colors hidden sm:block cursor-pointer"
          >
            <Music className="w-4 h-4 text-purple-300" />
          </button>
        </div>

        {/* Center: Current Mode Indicator */}
        <div className="bg-[#0f172a]/85 backdrop-blur-md px-4 py-1.5 rounded-2xl border-2 border-white/20 shadow-[0_8px_20px_rgba(0,0,0,0.4)] flex items-center gap-2">
          <ModeIcon className={`w-4 h-4 ${modeInfo.color}`} />
          <span className="text-xs font-black text-white tracking-wide uppercase">{modeInfo.name}</span>
        </div>

        {/* Right Side: Currency, Shop, Avatar, Account */}
        <div className="flex items-center gap-2 bg-[#0f172a]/85 backdrop-blur-md px-3 py-1.5 rounded-2xl border-2 border-white/20 shadow-[0_8px_20px_rgba(0,0,0,0.4)]">
          {/* Blox Coins Pill - High Contrast Vibrant Yellow */}
          <button
            onClick={() => {
              sounds.playStep();
              onOpenShop();
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-yellow-400 text-slate-950 font-black text-xs shadow-[0_3px_0_#ca8a04] hover:bg-yellow-300 active:translate-y-[2px] active:shadow-none transition-all cursor-pointer"
          >
            <Coins className="w-4 h-4 fill-slate-950" />
            <span>{user.coins.toLocaleString()}</span>
          </button>

          {/* Shop Button */}
          <button
            onClick={() => {
              sounds.playStep();
              onOpenShop();
            }}
            className="px-3 py-1.5 rounded-xl bg-gradient-to-b from-indigo-500 to-indigo-600 hover:from-indigo-400 hover:to-indigo-500 text-white font-black text-xs shadow-[0_3px_0_#3730a3] active:translate-y-[2px] active:shadow-none transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Магазин</span>
          </button>

          {/* Avatar Customizer Button */}
          <button
            onClick={() => {
              sounds.playStep();
              onOpenAvatarCustomizer();
            }}
            className="px-3 py-1.5 rounded-xl bg-gradient-to-b from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-black text-xs shadow-[0_3px_0_#0369a1] active:translate-y-[2px] active:shadow-none transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <Palette className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Аватар</span>
          </button>

          {/* Profile / Account Badge */}
          <button
            onClick={() => {
              sounds.playStep();
              if (user.isGuest) {
                onOpenAuth();
              } else {
                onOpenProfile();
              }
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition-all border border-white/20 cursor-pointer"
          >
            <div className="w-5 h-5 rounded-full bg-gradient-to-br from-yellow-300 to-amber-500 flex items-center justify-center text-[10px] font-black text-slate-950 shadow-xs">
              {user.displayName.charAt(0)}
            </div>
            <span className="hidden sm:inline max-w-[90px] truncate">{user.displayName}</span>
          </button>
        </div>
      </div>

      {/* ========================================================
          2. MODE-SPECIFIC OVERLAYS (Arena HP, Obby Stage, Tycoon Cash)
      ======================================================== */}
      <div className="flex items-end justify-between gap-4 pointer-events-none">
        {/* Left Side: Mode Status Badges */}
        <div>
          {/* ARENA MODE: Health bar & Wave */}
          {currentMode === 'arena' && (
            <div className="p-3.5 bg-[#0f172a]/90 backdrop-blur-md rounded-2xl border-2 border-red-500/40 shadow-[0_10px_25px_rgba(0,0,0,0.5)] space-y-2.5 max-w-xs">
              <div className="flex items-center justify-between text-xs font-black uppercase">
                <span className="text-red-400 flex items-center gap-1.5">
                  <Heart className="w-4 h-4 fill-red-500 text-red-500 animate-pulse" />
                  Здоровье (HP)
                </span>
                <span className="text-white bg-red-950/60 px-2 py-0.5 rounded-md border border-red-500/30">
                  {playerHealth} / {playerMaxHealth}
                </span>
              </div>
              <div className="w-48 h-3.5 bg-slate-900 rounded-full overflow-hidden border border-red-500/40 p-0.5">
                <div
                  style={{ width: `${(playerHealth / playerMaxHealth) * 100}%` }}
                  className="h-full bg-gradient-to-r from-red-600 via-rose-500 to-orange-400 rounded-full transition-all duration-200 shadow-xs"
                />
              </div>
              <div className="flex items-center justify-between text-[11px] font-bold text-slate-300 pt-1.5 border-t border-white/10">
                <span className="text-amber-300 font-extrabold">Волна {arenaWave}</span>
                <span className="text-cyan-300">ЛКМ / E — Стрелять</span>
              </div>
            </div>
          )}

          {/* OBBY MODE: Checkpoint / Stage */}
          {currentMode === 'obby' && (
            <div className="p-3.5 bg-[#0f172a]/90 backdrop-blur-md rounded-2xl border-2 border-pink-500/40 shadow-[0_10px_25px_rgba(0,0,0,0.5)] space-y-1.5">
              <div className="text-xs font-black text-pink-400 flex items-center gap-1.5 uppercase">
                <Trophy className="w-4 h-4 text-pink-400" />
                Этап: {obbyStage} / 5
              </div>
              <p className="text-[11px] font-semibold text-slate-200">
                Доберись до золотого замка на вершине облаков!
              </p>
            </div>
          )}

          {/* TYCOON MODE: Tycoon Cash */}
          {currentMode === 'tycoon' && (
            <div className="p-3.5 bg-[#0f172a]/90 backdrop-blur-md rounded-2xl border-2 border-emerald-500/40 shadow-[0_10px_25px_rgba(0,0,0,0.5)] space-y-1.5">
              <span className="text-[10px] font-black text-emerald-400 uppercase tracking-wider block">
                Баланс шахты (Tycoon Cash):
              </span>
              <div className="text-xl font-black text-white flex items-center gap-1.5">
                <Coins className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                <span className="text-yellow-400 font-black">${tycoonCash.toLocaleString()}</span>
              </div>
              <p className="text-[10px] font-semibold text-slate-300">Наступай на кнопки для покупки дропперов!</p>
            </div>
          )}
        </div>

        {/* Right Side Controls Hint */}
        <div className="hidden lg:flex flex-col items-end gap-1 bg-[#0f172a]/80 backdrop-blur-md px-3.5 py-2.5 rounded-2xl border-2 border-white/15 text-[11px] text-slate-300 shadow-xl">
          <div><b className="text-yellow-300">WASD / Стрелочки:</b> Движение</div>
          <div><b className="text-cyan-300">Пробел:</b> Прыжок</div>
          <div><b className="text-pink-300">Мышь:</b> Вращение камеры (360°)</div>
        </div>
      </div>
    </div>
  );
};
