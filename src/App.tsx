import React, { useEffect, useRef, useState } from 'react';
import { AvatarConfig, GameModeId, ShopItem, UserAccount, ChatMessage } from './types';
import { SHOP_ITEMS, GUEST_AVATAR_CONFIG, DEFAULT_AVATAR_CONFIG } from './data/shopCatalog';
import { GameEngine } from './game/GameEngine';
import { GameHUD } from './components/GameHUD';
import { AvatarCustomizer } from './components/AvatarCustomizer';
import { ShopModal } from './components/ShopModal';
import { AuthModal } from './components/AuthModal';
import { ProfileModal } from './components/ProfileModal';
import { EmotesWheel } from './components/EmotesWheel';
import { ChatBox } from './components/ChatBox';
import { MobileControls } from './components/MobileControls';
import { sounds } from './utils/audio';
import confetti from 'canvas-confetti';
import { Sparkles, Play, Shield, UserCheck } from 'lucide-react';

const STORAGE_KEY = 'bloxverse_v1_account';

const INITIAL_GUEST: UserAccount = {
  id: 'guest_7749',
  username: 'Guest_7749',
  displayName: 'Guest 7749',
  isGuest: true,
  coins: 450,
  gems: 15,
  level: 1,
  xp: 0,
  avatar: { ...GUEST_AVATAR_CONFIG },
  inventory: ['hat_cap_neon', 'shirt_hoodie', 'face_cool'],
  equippedItems: {
    hat: 'hat_cap_neon',
    shirtPattern: 'guest_logo',
    face: 'smile',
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

export default function App() {
  // 1. User Account State
  const [user, setUser] = useState<UserAccount>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch {
      // ignore
    }
    return INITIAL_GUEST;
  });

  // Save to LocalStorage on changes
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
    } catch {
      // ignore
    }
  }, [user]);

  // 2. Modals state
  const [showShop, setShowShop] = useState(false);
  const [showAvatarCustomizer, setShowAvatarCustomizer] = useState(false);
  const [showAuth, setShowAuth] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [showEmotes, setShowEmotes] = useState(false);
  const [showFirstTimeWelcome, setShowFirstTimeWelcome] = useState(() => {
    return !localStorage.getItem(STORAGE_KEY);
  });

  // 3. In-Game State
  const [currentMode, setCurrentMode] = useState<GameModeId>('lobby');
  const [playerHealth, setPlayerHealth] = useState(100);
  const [playerMaxHealth] = useState(100);
  const [arenaWave, setArenaWave] = useState(1);
  const [obbyStage, setObbyStage] = useState(1);
  const [tycoonCash, setTycoonCash] = useState(0);
  const [isMuted, setIsMuted] = useState(false);

  // 4. Chat Messages State
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      sender: 'Система',
      text: 'Добро пожаловать в BloxVerse 3D! Выбирай один из 3 режимов в порталах.',
      isSystem: true,
      time: '00:00',
    },
    {
      id: '2',
      sender: 'BloxMaster_99',
      text: 'Всем привет! Кто пойдет на Rainbow Obby?',
      isGuest: false,
      time: '00:01',
    },
    {
      id: '3',
      sender: 'NinjaPro',
      text: 'Я только что накопил на Шлем Валькирии в магазине!',
      isGuest: false,
      time: '00:02',
    },
  ]);

  // 5. Toast Notification State
  const [toast, setToast] = useState<{ text: string; id: number } | null>(null);

  const showToast = (text: string) => {
    const id = Date.now();
    setToast({ text, id });
    setTimeout(() => {
      setToast((curr) => (curr?.id === id ? null : curr));
    }, 3500);
  };

  // 6. GameEngine Container Reference
  const gameContainerRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<GameEngine | null>(null);

  // Initialize GameEngine
  useEffect(() => {
    if (!gameContainerRef.current) return;

    const engine = new GameEngine(gameContainerRef.current, user.avatar, {
      onCoinsEarned: (amount, reason) => {
        setUser((prev) => {
          const nextCoins = prev.coins + amount;
          const nextXp = prev.xp + amount;
          const nextLevel = Math.floor(nextXp / 500) + 1;
          return {
            ...prev,
            coins: nextCoins,
            xp: nextXp,
            level: nextLevel,
          };
        });
        showToast(`+${amount} 🪙 Блоксов! ${reason ? `(${reason})` : ''}`);
      },
      onCheckpointReached: (stage) => {
        setObbyStage(stage);
        showToast(`Этап ${stage} пройден! Чекпоинт сохранен 🏁`);
      },
      onObbyCompleted: (timeSeconds) => {
        setUser((prev) => ({
          ...prev,
          stats: {
            ...prev.stats,
            obbyCompletions: prev.stats.obbyCompletions + 1,
            obbyBestTime: prev.stats.obbyBestTime === 0 ? timeSeconds : Math.min(prev.stats.obbyBestTime, timeSeconds),
          },
        }));
        confetti({ particleCount: 150, spread: 100, origin: { y: 0.5 } });
        showToast(`🎉 ПОБЕДА В OBBY! Время: ${timeSeconds} сек. Награда: +500 🪙`);
      },
      onArenaKill: (score) => {
        setUser((prev) => ({
          ...prev,
          stats: {
            ...prev.stats,
            arenaKills: prev.stats.arenaKills + 1,
          },
        }));
      },
      onArenaWaveCleared: (wave) => {
        setArenaWave(wave + 1);
        setUser((prev) => ({
          ...prev,
          stats: {
            ...prev.stats,
            arenaHighestWave: Math.max(prev.stats.arenaHighestWave, wave + 1),
          },
        }));
        showToast(`⚔️ Волна ${wave} зачищена! Следующая волна начинается...`);
      },
      onPlayerHealthChange: (hp, maxHp) => {
        setPlayerHealth(hp);
      },
      onTycoonCashChange: (cash) => {
        setTycoonCash(cash);
        setUser((prev) => ({
          ...prev,
          stats: {
            ...prev.stats,
            tycoonTotalEarned: Math.max(prev.stats.tycoonTotalEarned, cash),
          },
        }));
      },
      onTycoonUpgradeBought: (upgradeId) => {
        showToast(`🏗️ Улучшение шахты построено!`);
      },
      onPlayerDied: () => {
        showToast(`💀 OOF! Возрождение на чекпоинте...`);
      },
      onPortalEnter: (mode) => {
        setCurrentMode(mode);
        showToast(`Телепортация в ${mode === 'obby' ? 'Rainbow Obby' : mode === 'arena' ? 'Laser Arena' : 'Miner Tycoon'}...`);
      },
    });

    engineRef.current = engine;

    return () => {
      engine.destroy();
      engineRef.current = null;
    };
  }, []);

  // Periodic friendly bot chat messages for vibrant multiplayer feel
  useEffect(() => {
    const botNames = ['SuperBlox', 'KittyGamer', 'ShadowWalker', 'Guest_4021', 'DragonSlayer', 'ProBuilder'];
    const botPhrases = [
      'Классная игра! Обби супер!',
      'Кто дошел до 4 этапа в паркуре?',
      'Лазерная Арена топ, на 3 волне появился гигант!',
      'Я накопил на алмазный дроппер в Tycoon!',
      'У кого есть крылья серафима?',
      'Привет всем! /e dance',
    ];

    const interval = setInterval(() => {
      const name = botNames[Math.floor(Math.random() * botNames.length)];
      const phrase = botPhrases[Math.floor(Math.random() * botPhrases.length)];
      const now = new Date();
      const timeStr = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;

      setMessages((prev) => [
        ...prev.slice(-25),
        {
          id: `${Date.now()}_${Math.random()}`,
          sender: name,
          text: phrase,
          isGuest: name.startsWith('Guest'),
          time: timeStr,
        },
      ]);
    }, 14000);

    return () => clearInterval(interval);
  }, []);

  // Handler for mode changes
  const handleSwitchMode = (mode: GameModeId) => {
    setCurrentMode(mode);
    if (engineRef.current) {
      engineRef.current.loadGameMode(mode);
    }
  };

  // Handler for avatar changes
  const handleSaveAvatar = (newConfig: AvatarConfig) => {
    setUser((prev) => ({
      ...prev,
      avatar: newConfig,
    }));
    if (engineRef.current) {
      engineRef.current.updateAvatarConfig(newConfig);
    }
  };

  // Handler for shop purchase
  const handlePurchase = (item: ShopItem, autoEquip: boolean) => {
    setUser((prev) => {
      const nextCoins = prev.coins - item.price;
      const nextInv = [...prev.inventory, item.id];
      let nextAvatar = { ...prev.avatar };

      if (autoEquip) {
        if (item.category === 'hat') nextAvatar.hat = item.id;
        if (item.category === 'back') nextAvatar.backAccessory = item.id;
        if (item.category === 'face') nextAvatar.face = item.meshType || 'smile';
        if (item.category === 'shirt') nextAvatar.shirtPattern = item.meshType || 'classic';
        if (item.category === 'aura') nextAvatar.auraEffect = item.meshType || 'none';
      }

      return {
        ...prev,
        coins: nextCoins,
        inventory: nextInv,
        avatar: nextAvatar,
      };
    });

    if (autoEquip && engineRef.current) {
      const nextAvatar = { ...user.avatar };
      if (item.category === 'hat') nextAvatar.hat = item.id;
      if (item.category === 'back') nextAvatar.backAccessory = item.id;
      if (item.category === 'face') nextAvatar.face = item.meshType || 'smile';
      if (item.category === 'shirt') nextAvatar.shirtPattern = item.meshType || 'classic';
      if (item.category === 'aura') nextAvatar.auraEffect = item.meshType || 'none';
      engineRef.current.updateAvatarConfig(nextAvatar);
    }

    showToast(`Куплен предмет: ${item.nameRu}! 🎉`);
  };

  // Daily reward handler
  const handleClaimDailyReward = () => {
    const bonus = 200;
    setUser((prev) => ({
      ...prev,
      coins: prev.coins + bonus,
      lastDailyRewardClaim: Date.now(),
    }));
    showToast(`🎁 Ежедневная награда получена: +${bonus} 🪙 Блоксов!`);
  };

  // Login handler
  const handleLogin = (newUser: UserAccount) => {
    setUser(newUser);
    if (engineRef.current) {
      engineRef.current.updateAvatarConfig(newUser.avatar);
    }
    showToast(`С возвращением, ${newUser.displayName}! 🎮`);
  };

  // Logout handler
  const handleLogout = () => {
    localStorage.removeItem(STORAGE_KEY);
    setUser(INITIAL_GUEST);
    if (engineRef.current) {
      engineRef.current.updateAvatarConfig(INITIAL_GUEST.avatar);
    }
    showToast('Вы вышли из аккаунта. Переключено на гостевой режим.');
  };

  // Emotes handler
  const handleTriggerEmote = (emote: string) => {
    if (engineRef.current) {
      engineRef.current.playEmote(emote);
    }
    showToast(`Эмоция: ${emote} ✨`);
  };

  // Chat message send handler
  const handleSendMessage = (text: string) => {
    const now = new Date();
    const timeStr = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
    setMessages((prev) => [
      ...prev,
      {
        id: `${Date.now()}_player`,
        sender: user.displayName,
        text,
        isGuest: user.isGuest,
        time: timeStr,
      },
    ]);
  };

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-slate-950 font-sans select-none">
      {/* 3D Game Canvas Viewport */}
      <div ref={gameContainerRef} className="absolute inset-0 w-full h-full cursor-grab active:cursor-grabbing" />

      {/* Roblox Game HUD & TopBar */}
      <GameHUD
        user={user}
        currentMode={currentMode}
        playerHealth={playerHealth}
        playerMaxHealth={playerMaxHealth}
        arenaWave={arenaWave}
        obbyStage={obbyStage}
        tycoonCash={tycoonCash}
        isMuted={isMuted}
        onToggleMute={() => {
          const next = !isMuted;
          setIsMuted(next);
          sounds.setMuted(next);
        }}
        onToggleBgm={() => {
          sounds.toggleBgm();
        }}
        onResetCharacter={() => {
          if (engineRef.current) {
            engineRef.current.respawn();
          }
        }}
        onSwitchMode={handleSwitchMode}
        onOpenShop={() => setShowShop(true)}
        onOpenAvatarCustomizer={() => setShowAvatarCustomizer(true)}
        onOpenProfile={() => setShowProfile(true)}
        onOpenAuth={() => setShowAuth(true)}
        onOpenEmotes={() => setShowEmotes(true)}
      />

      {/* Floating Chat Box (Bottom Left) */}
      <div className="absolute top-16 left-3 sm:left-4 z-20 pointer-events-auto">
        <ChatBox
          messages={messages}
          onSendMessage={handleSendMessage}
          onTriggerEmote={handleTriggerEmote}
        />
      </div>

      {/* Mobile Touch Virtual Controls */}
      <MobileControls
        currentMode={currentMode}
        onMove={(x, y) => {
          if (engineRef.current) engineRef.current.setTouchMove(x, y);
        }}
        onJump={(jump) => {
          if (engineRef.current) engineRef.current.setTouchJump(jump);
        }}
        onShoot={(shoot) => {
          if (engineRef.current) engineRef.current.setTouchShoot(shoot);
        }}
        onOpenEmotes={() => setShowEmotes(true)}
      />

      {/* Toast Reward Popups */}
      {toast && (
        <div className="absolute top-16 left-1/2 -translate-x-1/2 z-40 bg-[#0f172a]/95 backdrop-blur-md border-2 border-yellow-400 px-5 py-2.5 rounded-2xl text-yellow-400 font-black text-xs sm:text-sm shadow-[0_10px_25px_rgba(0,0,0,0.5)] flex items-center gap-2 animate-bounce">
          <Sparkles className="w-4 h-4 text-yellow-400 shrink-0" />
          <span>{toast.text}</span>
        </div>
      )}

      {/* Modals */}
      {showAvatarCustomizer && (
        <AvatarCustomizer
          currentConfig={user.avatar}
          inventory={user.inventory}
          shopItems={SHOP_ITEMS}
          onSave={handleSaveAvatar}
          onClose={() => setShowAvatarCustomizer(false)}
        />
      )}

      {showShop && (
        <ShopModal
          shopItems={SHOP_ITEMS}
          coins={user.coins}
          inventory={user.inventory}
          currentAvatar={user.avatar}
          lastDailyReward={user.lastDailyRewardClaim}
          onPurchase={handlePurchase}
          onClaimDailyReward={handleClaimDailyReward}
          onClose={() => setShowShop(false)}
        />
      )}

      {showAuth && (
        <AuthModal
          currentUser={user}
          onLogin={handleLogin}
          onClose={() => setShowAuth(false)}
        />
      )}

      {showProfile && (
        <ProfileModal
          user={user}
          onLogout={handleLogout}
          onClose={() => setShowProfile(false)}
        />
      )}

      {showEmotes && (
        <EmotesWheel
          onSelectEmote={handleTriggerEmote}
          onClose={() => setShowEmotes(false)}
        />
      )}

      {/* First Time Welcome Dialog */}
      {showFirstTimeWelcome && (
        <div className="fixed inset-0 z-50 bg-[#0f172a]/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#1e1b4b] border-4 border-white/20 rounded-3xl p-6 max-w-md w-full shadow-[0_20px_50px_rgba(0,0,0,0.7)] text-center space-y-5">
            <div className="w-16 h-16 rounded-3xl bg-yellow-400 mx-auto flex items-center justify-center shadow-[0_4px_0_#ca8a04] text-slate-950 font-black text-2xl">
              <div className="w-8 h-8 rounded-md bg-slate-950 rotate-12 flex items-center justify-center">
                <div className="w-3 h-3 bg-yellow-400 rounded-xs" />
              </div>
            </div>

            <div>
              <h2 className="text-2xl font-black text-white tracking-wide">Добро пожаловать в BloxVerse 3D!</h2>
              <p className="text-xs text-indigo-200 mt-2 leading-relaxed font-medium">
                Исследуй 3D мир в стиле Roblox! Тебя ждут 3 игровых режима, кастомизация аватара и магазин уникальных скинов за игровую валюту.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <button
                onClick={() => {
                  sounds.playVictory();
                  setShowFirstTimeWelcome(false);
                }}
                className="py-3 px-4 rounded-xl text-xs font-black text-white bg-white/10 hover:bg-white/20 border-2 border-white/20 shadow-md transition-all flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Shield className="w-4 h-4 text-cyan-400" />
                Играть как Гость
              </button>

              <button
                onClick={() => {
                  sounds.playStep();
                  setShowFirstTimeWelcome(false);
                  setShowAuth(true);
                }}
                className="py-3 px-4 rounded-xl text-xs font-black text-slate-950 bg-yellow-400 hover:bg-yellow-300 shadow-[0_3px_0_#ca8a04] active:translate-y-[2px] active:shadow-none transition-all flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <UserCheck className="w-4 h-4" />
                Создать аккаунт
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
