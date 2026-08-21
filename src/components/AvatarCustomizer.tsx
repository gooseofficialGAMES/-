import React, { useState } from 'react';
import { AvatarConfig, ShopItem } from '../types';
import { CLASSIC_ROBLOX_COLORS, DEFAULT_AVATAR_CONFIG, GUEST_AVATAR_CONFIG } from '../data/shopCatalog';
import { Avatar3DPreview } from './Avatar3DPreview';
import { Palette, Sparkles, Check, RefreshCw, X, Shield, Shirt, Smile, Crown } from 'lucide-react';
import { sounds } from '../utils/audio';

interface Props {
  currentConfig: AvatarConfig;
  inventory: string[];
  shopItems: ShopItem[];
  onSave: (config: AvatarConfig) => void;
  onClose: () => void;
}

type TabType = 'colors' | 'hats' | 'back' | 'faces' | 'shirts' | 'auras' | 'presets';
type BodyPart = 'head' | 'torso' | 'leftArm' | 'rightArm' | 'leftLeg' | 'rightLeg' | 'all';

export const AvatarCustomizer: React.FC<Props> = ({
  currentConfig,
  inventory,
  shopItems,
  onSave,
  onClose,
}) => {
  const [config, setConfig] = useState<AvatarConfig>({ ...currentConfig });
  const [activeTab, setActiveTab] = useState<TabType>('colors');
  const [selectedBodyPart, setSelectedBodyPart] = useState<BodyPart>('all');

  const ownedItems = shopItems.filter((item) => inventory.includes(item.id));

  const handleColorSelect = (hex: string) => {
    sounds.playStep();
    setConfig((prev) => {
      if (selectedBodyPart === 'all') {
        return {
          ...prev,
          bodyColors: {
            head: hex,
            torso: hex,
            leftArm: hex,
            rightArm: hex,
            leftLeg: hex,
            rightLeg: hex,
          },
        };
      }
      return {
        ...prev,
        bodyColors: {
          ...prev.bodyColors,
          [selectedBodyPart]: hex,
        },
      };
    });
  };

  const handleEquipItem = (item: ShopItem) => {
    sounds.playStep();
    setConfig((prev) => {
      if (item.category === 'hat') {
        return { ...prev, hat: prev.hat === item.id ? 'none' : item.id };
      }
      if (item.category === 'back') {
        return { ...prev, backAccessory: prev.backAccessory === item.id ? 'none' : item.id };
      }
      if (item.category === 'face') {
        return { ...prev, face: item.meshType || 'smile' };
      }
      if (item.category === 'shirt') {
        return { ...prev, shirtPattern: item.meshType || 'classic' };
      }
      if (item.category === 'aura') {
        return { ...prev, auraEffect: prev.auraEffect === (item.meshType || 'none') ? 'none' : (item.meshType || 'none') };
      }
      return prev;
    });
  };

  const applyPreset = (type: string) => {
    sounds.playCash();
    if (type === 'noob') {
      setConfig({ ...DEFAULT_AVATAR_CONFIG });
    } else if (type === 'guest') {
      setConfig({ ...GUEST_AVATAR_CONFIG });
    } else if (type === 'ninja') {
      setConfig({
        bodyColors: {
          head: '#1B2A35',
          torso: '#1B2A35',
          leftArm: '#1B2A35',
          rightArm: '#1B2A35',
          leftLeg: '#1B2A35',
          rightLeg: '#1B2A35',
        },
        face: 'mischief',
        hat: 'hat_horns',
        backAccessory: 'back_katana',
        shirtPattern: 'flames',
        auraEffect: 'fire',
        scale: { height: 1, width: 1, headScale: 1 },
      });
    } else if (type === 'king') {
      setConfig({
        bodyColors: {
          head: '#F5CD2F',
          torso: '#0f172a',
          leftArm: '#F5CD2F',
          rightArm: '#F5CD2F',
          leftLeg: '#0f172a',
          rightLeg: '#0f172a',
        },
        face: 'cool',
        hat: 'hat_crown_king',
        backAccessory: 'back_cape_gold',
        shirtPattern: 'tuxedo',
        auraEffect: 'rainbow',
        scale: { height: 1, width: 1, headScale: 1 },
      });
    }
  };

  const handleSaveAndClose = () => {
    sounds.playVictory();
    onSave(config);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#0f172a]/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
      <div className="bg-[#1e1b4b] border-4 border-white/20 rounded-3xl w-full max-w-5xl shadow-[0_20px_50px_rgba(0,0,0,0.7)] overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b-2 border-white/10 bg-[#0f172a]/80">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-2xl bg-gradient-to-b from-cyan-400 to-blue-600 text-white shadow-[0_4px_0_#0284c7]">
              <Palette className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-black text-white tracking-wide uppercase">Редактор Аватара</h2>
              <p className="text-xs text-indigo-200">Настрой цвета частей тела, аксессуары и эффекты персонажа</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-indigo-200 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-0 flex-1 overflow-hidden">
          {/* Left / 3D Preview Column */}
          <div className="lg:col-span-5 bg-[#0f172a]/60 p-4 border-b lg:border-b-0 lg:border-r-2 border-white/10 flex flex-col justify-between">
            <div className="flex-1 min-h-[280px] lg:min-h-[420px] rounded-2xl bg-[#1e1b4b]/80 border-2 border-white/20 overflow-hidden relative shadow-inner">
              <Avatar3DPreview config={config} />
            </div>

            {/* Quick Reset & Presets bar */}
            <div className="mt-4 grid grid-cols-3 gap-2">
              <button
                onClick={() => applyPreset('noob')}
                className="py-2.5 px-2 bg-yellow-400 hover:bg-yellow-300 text-slate-950 text-xs font-black rounded-xl shadow-[0_3px_0_#ca8a04] active:translate-y-[2px] active:shadow-none transition-all flex items-center justify-center gap-1 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Нуб
              </button>
              <button
                onClick={() => applyPreset('guest')}
                className="py-2.5 px-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-black rounded-xl shadow-[0_3px_0_#3730a3] active:translate-y-[2px] active:shadow-none transition-all flex items-center justify-center gap-1 cursor-pointer"
              >
                <Shield className="w-3.5 h-3.5 text-cyan-300" />
                Гость
              </button>
              <button
                onClick={() => applyPreset('ninja')}
                className="py-2.5 px-2 bg-gradient-to-r from-purple-600 to-pink-600 hover:brightness-110 text-white text-xs font-black rounded-xl shadow-[0_3px_0_#581c87] active:translate-y-[2px] active:shadow-none transition-all flex items-center justify-center gap-1 cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                Ниндзя
              </button>
            </div>
          </div>

          {/* Right / Customizer Controls Column */}
          <div className="lg:col-span-7 flex flex-col overflow-hidden bg-[#1e1b4b]">
            {/* Tabs */}
            <div className="flex items-center gap-1.5 p-3 border-b-2 border-white/10 overflow-x-auto scrollbar-none bg-[#0f172a]/40">
              <button
                onClick={() => setActiveTab('colors')}
                className={`px-3.5 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer ${
                  activeTab === 'colors'
                    ? 'bg-yellow-400 text-slate-950 shadow-[0_3px_0_#ca8a04]'
                    : 'text-indigo-200 hover:text-white hover:bg-white/10'
                }`}
              >
                <Palette className="w-4 h-4" />
                Цвета тела
              </button>
              <button
                onClick={() => setActiveTab('hats')}
                className={`px-3.5 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer ${
                  activeTab === 'hats'
                    ? 'bg-yellow-400 text-slate-950 shadow-[0_3px_0_#ca8a04]'
                    : 'text-indigo-200 hover:text-white hover:bg-white/10'
                }`}
              >
                <Crown className="w-4 h-4" />
                Шапки
              </button>
              <button
                onClick={() => setActiveTab('back')}
                className={`px-3.5 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer ${
                  activeTab === 'back'
                    ? 'bg-yellow-400 text-slate-950 shadow-[0_3px_0_#ca8a04]'
                    : 'text-indigo-200 hover:text-white hover:bg-white/10'
                }`}
              >
                <Shield className="w-4 h-4" />
                Спина
              </button>
              <button
                onClick={() => setActiveTab('faces')}
                className={`px-3.5 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer ${
                  activeTab === 'faces'
                    ? 'bg-yellow-400 text-slate-950 shadow-[0_3px_0_#ca8a04]'
                    : 'text-indigo-200 hover:text-white hover:bg-white/10'
                }`}
              >
                <Smile className="w-4 h-4" />
                Лица
              </button>
              <button
                onClick={() => setActiveTab('shirts')}
                className={`px-3.5 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer ${
                  activeTab === 'shirts'
                    ? 'bg-yellow-400 text-slate-950 shadow-[0_3px_0_#ca8a04]'
                    : 'text-indigo-200 hover:text-white hover:bg-white/10'
                }`}
              >
                <Shirt className="w-4 h-4" />
                Одежда
              </button>
              <button
                onClick={() => setActiveTab('auras')}
                className={`px-3.5 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer ${
                  activeTab === 'auras'
                    ? 'bg-yellow-400 text-slate-950 shadow-[0_3px_0_#ca8a04]'
                    : 'text-indigo-200 hover:text-white hover:bg-white/10'
                }`}
              >
                <Sparkles className="w-4 h-4" />
                Ауры
              </button>
            </div>

            {/* Tab Contents */}
            <div className="flex-1 p-5 overflow-y-auto max-h-[50vh] lg:max-h-[55vh]">
              {/* TAB 1: BODY COLORS */}
              {activeTab === 'colors' && (
                <div className="space-y-5">
                  <div>
                    <label className="text-xs font-black text-indigo-200 uppercase tracking-wider block mb-2.5">
                      1. Выберите часть тела:
                    </label>
                    <div className="grid grid-cols-3 sm:grid-cols-7 gap-2">
                      {[
                        { id: 'all', label: 'Всё тело' },
                        { id: 'head', label: 'Голова' },
                        { id: 'torso', label: 'Торс' },
                        { id: 'leftArm', label: 'Лев. Рука' },
                        { id: 'rightArm', label: 'Прав. Рука' },
                        { id: 'leftLeg', label: 'Лев. Нога' },
                        { id: 'rightLeg', label: 'Прав. Нога' },
                      ].map((part) => (
                        <button
                          key={part.id}
                          onClick={() => {
                            sounds.playStep();
                            setSelectedBodyPart(part.id as BodyPart);
                          }}
                          className={`py-2 px-2 rounded-xl text-xs font-black text-center transition-all border-2 cursor-pointer ${
                            selectedBodyPart === part.id
                              ? 'bg-yellow-400 border-yellow-300 text-slate-950 shadow-[0_3px_0_#ca8a04]'
                              : 'bg-[#0f172a]/60 border-white/15 text-white hover:bg-[#0f172a]'
                          }`}
                        >
                          {part.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-black text-indigo-200 uppercase tracking-wider block mb-2.5">
                      2. Выберите цвет из палитры Roblox:
                    </label>
                    <div className="grid grid-cols-4 sm:grid-cols-8 gap-2.5">
                      {CLASSIC_ROBLOX_COLORS.map((c) => {
                        const isCurrent =
                          selectedBodyPart === 'all'
                            ? config.bodyColors.head === c.hex
                            : config.bodyColors[selectedBodyPart] === c.hex;

                        return (
                          <button
                            key={c.hex}
                            onClick={() => handleColorSelect(c.hex)}
                            title={c.name}
                            style={{ backgroundColor: c.hex }}
                            className={`h-11 rounded-xl shadow-md transition-all flex items-center justify-center relative cursor-pointer border-2 border-white/20 ${
                              isCurrent
                                ? 'ring-4 ring-yellow-400 scale-105 z-10 border-white'
                                : 'hover:scale-105 opacity-90 hover:opacity-100'
                            }`}
                          >
                            {isCurrent && (
                              <Check
                                className={`w-6 h-6 stroke-[3] ${
                                  ['#F2F3F3', '#F5CD2F', '#D7C59A', '#DA8541', '#80BBDB'].includes(c.hex)
                                    ? 'text-black'
                                    : 'text-white'
                                }`}
                              />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 2: HATS */}
              {activeTab === 'hats' && (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  <div
                    onClick={() => setConfig((p) => ({ ...p, hat: 'none' }))}
                    className={`p-4 rounded-2xl border-2 cursor-pointer transition-all flex flex-col items-center justify-center text-center gap-2 ${
                      config.hat === 'none'
                        ? 'bg-indigo-900/60 border-yellow-400 ring-2 ring-yellow-400'
                        : 'bg-[#0f172a]/50 border-white/15 hover:border-white/30 hover:bg-[#0f172a]'
                    }`}
                  >
                    <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center text-slate-300">
                      <X className="w-6 h-6" />
                    </div>
                    <span className="text-xs font-black text-white">Без убора</span>
                  </div>

                  {shopItems
                    .filter((item) => item.category === 'hat')
                    .map((item) => {
                      const isOwned = inventory.includes(item.id);
                      const isEquipped = config.hat === item.id;

                      return (
                        <div
                          key={item.id}
                          onClick={() => {
                            if (isOwned) handleEquipItem(item);
                          }}
                          className={`p-3.5 rounded-2xl border-2 transition-all flex flex-col items-center justify-between gap-2 relative ${
                            isEquipped
                              ? 'bg-indigo-900/70 border-cyan-400 ring-2 ring-cyan-400'
                              : isOwned
                              ? 'bg-[#0f172a]/50 border-white/15 hover:border-white/30 hover:bg-[#0f172a] cursor-pointer'
                              : 'bg-[#0f172a]/30 border-white/5 opacity-50'
                          }`}
                        >
                          <div
                            className="w-14 h-14 rounded-2xl flex items-center justify-center shadow-inner border border-white/10"
                            style={{ backgroundColor: `${item.color}30`, color: item.color }}
                          >
                            <Crown className="w-7 h-7" />
                          </div>
                          <div className="text-center">
                            <span className="text-xs font-black text-white block truncate">{item.nameRu}</span>
                            <span className="text-[10px] font-bold text-indigo-300">{item.rarity.toUpperCase()}</span>
                          </div>

                          {isEquipped && (
                            <span className="text-[10px] bg-cyan-400 text-slate-950 font-black px-2.5 py-0.5 rounded-full shadow-xs">
                              Надето
                            </span>
                          )}
                          {!isOwned && (
                            <span className="text-[10px] bg-yellow-400 text-slate-950 font-black px-2 py-0.5 rounded-full shadow-xs">
                              🔒 В магазине
                            </span>
                          )}
                        </div>
                      );
                    })}
                </div>
              )}

              {/* TAB 3: BACK ACCESSORIES */}
              {activeTab === 'back' && (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  <div
                    onClick={() => setConfig((p) => ({ ...p, backAccessory: 'none' }))}
                    className={`p-4 rounded-2xl border-2 cursor-pointer transition-all flex flex-col items-center justify-center text-center gap-2 ${
                      config.backAccessory === 'none'
                        ? 'bg-indigo-900/60 border-yellow-400 ring-2 ring-yellow-400'
                        : 'bg-[#0f172a]/50 border-white/15 hover:border-white/30 hover:bg-[#0f172a]'
                    }`}
                  >
                    <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center text-slate-300">
                      <X className="w-6 h-6" />
                    </div>
                    <span className="text-xs font-black text-white">Без аксессуара</span>
                  </div>

                  {shopItems
                    .filter((item) => item.category === 'back')
                    .map((item) => {
                      const isOwned = inventory.includes(item.id);
                      const isEquipped = config.backAccessory === item.id;

                      return (
                        <div
                          key={item.id}
                          onClick={() => {
                            if (isOwned) handleEquipItem(item);
                          }}
                          className={`p-3.5 rounded-2xl border-2 transition-all flex flex-col items-center justify-between gap-2 relative ${
                            isEquipped
                              ? 'bg-indigo-900/70 border-cyan-400 ring-2 ring-cyan-400'
                              : isOwned
                              ? 'bg-[#0f172a]/50 border-white/15 hover:border-white/30 hover:bg-[#0f172a] cursor-pointer'
                              : 'bg-[#0f172a]/30 border-white/5 opacity-50'
                          }`}
                        >
                          <div
                            className="w-14 h-14 rounded-2xl flex items-center justify-center shadow-inner border border-white/10"
                            style={{ backgroundColor: `${item.color}30`, color: item.color }}
                          >
                            <Shield className="w-7 h-7" />
                          </div>
                          <div className="text-center">
                            <span className="text-xs font-black text-white block truncate">{item.nameRu}</span>
                            <span className="text-[10px] font-bold text-indigo-300">{item.rarity.toUpperCase()}</span>
                          </div>

                          {isEquipped && (
                            <span className="text-[10px] bg-cyan-400 text-slate-950 font-black px-2.5 py-0.5 rounded-full shadow-xs">
                              Надето
                            </span>
                          )}
                          {!isOwned && (
                            <span className="text-[10px] bg-yellow-400 text-slate-950 font-black px-2 py-0.5 rounded-full shadow-xs">
                              🔒 В магазине
                            </span>
                          )}
                        </div>
                      );
                    })}
                </div>
              )}

              {/* TAB 4: FACES */}
              {activeTab === 'faces' && (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {['smile', 'cool', 'mischief', 'beast', 'cyborg', 'anime'].map((faceId) => {
                    const faceItem = shopItems.find((i) => i.meshType === faceId);
                    const isOwned = faceId === 'smile' || (faceItem && inventory.includes(faceItem.id));
                    const isEquipped = config.face === faceId;

                    return (
                      <div
                        key={faceId}
                        onClick={() => {
                          if (isOwned) setConfig((p) => ({ ...p, face: faceId }));
                        }}
                        className={`p-3.5 rounded-2xl border-2 transition-all flex flex-col items-center justify-between gap-2 relative ${
                          isEquipped
                            ? 'bg-indigo-900/70 border-cyan-400 ring-2 ring-cyan-400'
                            : isOwned
                            ? 'bg-[#0f172a]/50 border-white/15 hover:border-white/30 hover:bg-[#0f172a] cursor-pointer'
                            : 'bg-[#0f172a]/30 border-white/5 opacity-50'
                        }`}
                      >
                        <div className="w-14 h-14 rounded-2xl bg-yellow-400 text-slate-950 flex items-center justify-center font-black text-2xl shadow-md">
                          {faceId === 'smile' && ':D'}
                          {faceId === 'cool' && 'B)'}
                          {faceId === 'mischief' && '>:)'}
                          {faceId === 'beast' && 'O_O'}
                          {faceId === 'cyborg' && '[•]'}
                          {faceId === 'anime' && '^w^'}
                        </div>
                        <span className="text-xs font-black text-white capitalize">
                          {faceItem ? faceItem.nameRu : 'Классическая улыбка'}
                        </span>
                        {isEquipped && (
                          <span className="text-[10px] bg-cyan-400 text-slate-950 font-black px-2.5 py-0.5 rounded-full shadow-xs">
                            Надето
                          </span>
                        )}
                        {!isOwned && (
                          <span className="text-[10px] bg-yellow-400 text-slate-950 font-black px-2 py-0.5 rounded-full shadow-xs">
                            🔒 В магазине
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {/* TAB 5: SHIRTS / PATTERNS */}
              {activeTab === 'shirts' && (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {['classic', 'guest_logo', 'tuxedo', 'hoodie', 'flames', 'camo'].map((patternId) => {
                    const shirtItem = shopItems.find((i) => i.meshType === patternId);
                    const isOwned = ['classic', 'guest_logo'].includes(patternId) || (shirtItem && inventory.includes(shirtItem.id));
                    const isEquipped = config.shirtPattern === patternId;

                    return (
                      <div
                        key={patternId}
                        onClick={() => {
                          if (isOwned) setConfig((p) => ({ ...p, shirtPattern: patternId }));
                        }}
                        className={`p-3.5 rounded-2xl border-2 transition-all flex flex-col items-center justify-between gap-2 relative ${
                          isEquipped
                            ? 'bg-indigo-900/70 border-cyan-400 ring-2 ring-cyan-400'
                            : isOwned
                            ? 'bg-[#0f172a]/50 border-white/15 hover:border-white/30 hover:bg-[#0f172a] cursor-pointer'
                            : 'bg-[#0f172a]/30 border-white/5 opacity-50'
                        }`}
                      >
                        <div className="w-14 h-14 rounded-2xl bg-white/10 flex items-center justify-center text-white border border-white/10">
                          <Shirt className="w-7 h-7" />
                        </div>
                        <span className="text-xs font-black text-white">
                          {shirtItem ? shirtItem.nameRu : (patternId === 'guest_logo' ? 'Логотип Гостя' : 'Классика')}
                        </span>
                        {isEquipped && (
                          <span className="text-[10px] bg-cyan-400 text-slate-950 font-black px-2.5 py-0.5 rounded-full shadow-xs">
                            Надето
                          </span>
                        )}
                        {!isOwned && (
                          <span className="text-[10px] bg-yellow-400 text-slate-950 font-black px-2 py-0.5 rounded-full shadow-xs">
                            🔒 В магазине
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {/* TAB 6: AURAS */}
              {activeTab === 'auras' && (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  <div
                    onClick={() => setConfig((p) => ({ ...p, auraEffect: 'none' }))}
                    className={`p-4 rounded-2xl border-2 cursor-pointer transition-all flex flex-col items-center justify-center text-center gap-2 ${
                      config.auraEffect === 'none'
                        ? 'bg-indigo-900/60 border-yellow-400 ring-2 ring-yellow-400'
                        : 'bg-[#0f172a]/50 border-white/15 hover:border-white/30 hover:bg-[#0f172a]'
                    }`}
                  >
                    <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center text-slate-300">
                      <X className="w-6 h-6" />
                    </div>
                    <span className="text-xs font-black text-white">Без ауры</span>
                  </div>

                  {shopItems
                    .filter((item) => item.category === 'aura')
                    .map((item) => {
                      const isOwned = inventory.includes(item.id);
                      const isEquipped = config.auraEffect === item.meshType;

                      return (
                        <div
                          key={item.id}
                          onClick={() => {
                            if (isOwned) handleEquipItem(item);
                          }}
                          className={`p-3.5 rounded-2xl border-2 transition-all flex flex-col items-center justify-between gap-2 relative ${
                            isEquipped
                              ? 'bg-indigo-900/70 border-cyan-400 ring-2 ring-cyan-400'
                              : isOwned
                              ? 'bg-[#0f172a]/50 border-white/15 hover:border-white/30 hover:bg-[#0f172a] cursor-pointer'
                              : 'bg-[#0f172a]/30 border-white/5 opacity-50'
                          }`}
                        >
                          <div
                            className="w-14 h-14 rounded-2xl flex items-center justify-center shadow-inner border border-white/10"
                            style={{ backgroundColor: `${item.color}30`, color: item.color }}
                          >
                            <Sparkles className="w-7 h-7" />
                          </div>
                          <div className="text-center">
                            <span className="text-xs font-black text-white block truncate">{item.nameRu}</span>
                            <span className="text-[10px] font-bold text-indigo-300">{item.rarity.toUpperCase()}</span>
                          </div>

                          {isEquipped && (
                            <span className="text-[10px] bg-cyan-400 text-slate-950 font-black px-2.5 py-0.5 rounded-full shadow-xs">
                              Надето
                            </span>
                          )}
                          {!isOwned && (
                            <span className="text-[10px] bg-yellow-400 text-slate-950 font-black px-2 py-0.5 rounded-full shadow-xs">
                              🔒 В магазине
                            </span>
                          )}
                        </div>
                      );
                    })}
                </div>
              )}
            </div>

            {/* Bottom Actions Bar */}
            <div className="p-4 border-t-2 border-white/10 bg-[#0f172a]/90 flex items-center justify-end gap-3">
              <button
                onClick={onClose}
                className="px-5 py-2.5 rounded-xl text-xs font-black text-indigo-200 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              >
                Отмена
              </button>
              <button
                onClick={handleSaveAndClose}
                className="px-6 py-2.5 rounded-xl text-xs font-black text-slate-950 bg-yellow-400 hover:bg-yellow-300 shadow-[0_4px_0_#ca8a04] active:translate-y-[2px] active:shadow-none transition-all flex items-center gap-2 uppercase tracking-wide cursor-pointer"
              >
                <Check className="w-4 h-4" />
                Сохранить и надеть
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
