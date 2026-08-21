import React, { useState } from 'react';
import { ShopItem, AvatarConfig, Rarity } from '../types';
import { Avatar3DPreview } from './Avatar3DPreview';
import { ShoppingBag, Sparkles, Crown, Shield, Shirt, Smile, Gift, X, Check, Lock, Coins } from 'lucide-react';
import confetti from 'canvas-confetti';
import { sounds } from '../utils/audio';

interface Props {
  shopItems: ShopItem[];
  coins: number;
  inventory: string[];
  currentAvatar: AvatarConfig;
  lastDailyReward?: number;
  onPurchase: (item: ShopItem, autoEquip: boolean) => void;
  onClaimDailyReward: () => void;
  onClose: () => void;
}

export const ShopModal: React.FC<Props> = ({
  shopItems,
  coins,
  inventory,
  currentAvatar,
  lastDailyReward,
  onPurchase,
  onClaimDailyReward,
  onClose,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedItem, setSelectedItem] = useState<ShopItem>(shopItems[0]);

  // Preview config with selected item temporarily applied
  const previewConfig: AvatarConfig = React.useMemo(() => {
    if (!selectedItem) return currentAvatar;
    const cfg = { ...currentAvatar };
    if (selectedItem.category === 'hat') cfg.hat = selectedItem.id;
    if (selectedItem.category === 'back') cfg.backAccessory = selectedItem.id;
    if (selectedItem.category === 'face') cfg.face = selectedItem.meshType || 'smile';
    if (selectedItem.category === 'shirt') cfg.shirtPattern = selectedItem.meshType || 'classic';
    if (selectedItem.category === 'aura') cfg.auraEffect = selectedItem.meshType || 'none';
    return cfg;
  }, [currentAvatar, selectedItem]);

  const filteredItems = shopItems.filter((item) => {
    if (selectedCategory === 'all') return true;
    return item.category === selectedCategory;
  });

  const isOwned = inventory.includes(selectedItem?.id);
  const canAfford = coins >= (selectedItem?.price || 0);

  const canClaimDaily = !lastDailyReward || Date.now() - lastDailyReward > 24 * 60 * 60 * 1000;

  const handleBuy = (autoEquip: boolean) => {
    if (!selectedItem || isOwned || !canAfford) return;

    if (selectedItem.rarity === 'mythic' || selectedItem.rarity === 'legendary') {
      confetti({
        particleCount: 120,
        spread: 80,
        origin: { y: 0.6 },
      });
    }

    sounds.playCash();
    onPurchase(selectedItem, autoEquip);
  };

  const getRarityBadge = (rarity: Rarity) => {
    switch (rarity) {
      case 'mythic':
        return {
          bg: 'bg-purple-900/90 text-purple-200 border-2 border-purple-400',
          glow: 'from-purple-600 to-pink-500',
          label: 'МИФИЧЕСКИЙ',
        };
      case 'legendary':
        return {
          bg: 'bg-amber-900/90 text-amber-200 border-2 border-amber-400',
          glow: 'from-amber-500 to-orange-500',
          label: 'ЛЕГЕНДАРНЫЙ',
        };
      case 'epic':
        return {
          bg: 'bg-indigo-900/90 text-indigo-200 border-2 border-indigo-400',
          glow: 'from-indigo-500 to-blue-500',
          label: 'ЭПИЧЕСКИЙ',
        };
      case 'rare':
        return {
          bg: 'bg-cyan-900/90 text-cyan-200 border-2 border-cyan-400',
          glow: 'from-blue-500 to-cyan-500',
          label: 'РЕДКИЙ',
        };
      default:
        return {
          bg: 'bg-slate-800 text-slate-200 border-2 border-slate-600',
          glow: 'from-slate-600 to-slate-500',
          label: 'ОБЫЧНЫЙ',
        };
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#0f172a]/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
      <div className="bg-[#1e1b4b] border-4 border-white/20 rounded-3xl w-full max-w-5xl shadow-[0_20px_50px_rgba(0,0,0,0.7)] overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b-2 border-white/10 bg-[#0f172a]/80">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-2xl bg-yellow-400 text-slate-950 shadow-[0_4px_0_#ca8a04] font-black">
              <ShoppingBag className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-black text-white tracking-wide uppercase">Магазин Скинов и Предметов</h2>
              <p className="text-xs text-indigo-200">Покупай эксклюзивные шапки, крылья, катаны и ауры за Блоксы</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Daily Reward Bonus Button */}
            <button
              onClick={() => {
                if (canClaimDaily) {
                  sounds.playVictory();
                  confetti({ particleCount: 60, spread: 60, origin: { y: 0.2 } });
                  onClaimDailyReward();
                }
              }}
              className={`py-2 px-3.5 rounded-2xl border-2 text-xs font-black transition-all flex items-center gap-1.5 cursor-pointer ${
                canClaimDaily
                  ? 'bg-gradient-to-r from-emerald-500 to-teal-400 text-slate-950 border-white shadow-[0_3px_0_#065f46] animate-bounce active:translate-y-[2px]'
                  : 'bg-white/10 text-slate-400 border-white/10 opacity-70'
              }`}
            >
              <Gift className="w-4 h-4 text-slate-950 fill-slate-950" />
              {canClaimDaily ? 'Бонус: +200 🪙' : 'Бонус получен'}
            </button>

            {/* Coins Counter */}
            <div className="flex items-center gap-2 px-4 py-2 bg-yellow-400 rounded-2xl text-slate-950 font-black text-sm shadow-[0_3px_0_#ca8a04]">
              <Coins className="w-4 h-4 fill-slate-950" />
              {coins.toLocaleString()}
            </div>

            <button
              onClick={onClose}
              className="p-2 rounded-xl text-indigo-200 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* Content Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-0 flex-1 overflow-hidden">
          {/* Left / Items Catalog Column */}
          <div className="lg:col-span-7 flex flex-col overflow-hidden bg-[#1e1b4b]/95 border-r-2 border-white/10">
            {/* Category Filter Tabs */}
            <div className="flex items-center gap-1.5 p-3 border-b-2 border-white/10 overflow-x-auto scrollbar-none bg-[#0f172a]/40">
              {[
                { id: 'all', label: 'Все', icon: ShoppingBag },
                { id: 'hat', label: 'Шапки', icon: Crown },
                { id: 'back', label: 'Спина', icon: Shield },
                { id: 'face', label: 'Лица', icon: Smile },
                { id: 'shirt', label: 'Одежда', icon: Shirt },
                { id: 'aura', label: 'Ауры', icon: Sparkles },
              ].map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => {
                      sounds.playStep();
                      setSelectedCategory(tab.id);
                    }}
                    className={`px-3.5 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                      selectedCategory === tab.id
                        ? 'bg-yellow-400 text-slate-950 shadow-[0_3px_0_#ca8a04]'
                        : 'text-indigo-200 hover:text-white hover:bg-white/10'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Catalog Grid */}
            <div className="flex-1 p-4 overflow-y-auto max-h-[50vh] lg:max-h-[58vh] grid grid-cols-2 sm:grid-cols-3 gap-3">
              {filteredItems.map((item) => {
                const owned = inventory.includes(item.id);
                const isSelected = selectedItem?.id === item.id;
                const rarityStyle = getRarityBadge(item.rarity);

                return (
                  <div
                    key={item.id}
                    onClick={() => {
                      sounds.playStep();
                      setSelectedItem(item);
                    }}
                    className={`p-3.5 rounded-2xl border-2 transition-all cursor-pointer flex flex-col justify-between relative group overflow-hidden ${
                      isSelected
                        ? 'bg-indigo-900/60 border-yellow-400 ring-2 ring-yellow-400 shadow-xl'
                        : owned
                        ? 'bg-[#0f172a]/60 border-white/20 hover:border-white/40'
                        : 'bg-[#0f172a]/40 border-white/10 hover:border-white/30 hover:bg-[#0f172a]/70'
                    }`}
                  >
                    {/* Glowing corner gradient */}
                    {['mythic', 'legendary'].includes(item.rarity) && (
                      <div
                        className={`absolute top-0 right-0 w-20 h-20 bg-gradient-to-bl ${rarityStyle.glow} opacity-30 blur-xl pointer-events-none`}
                      />
                    )}

                    <div className="flex items-start justify-between">
                      <span
                        className={`text-[9px] font-black px-2 py-0.5 rounded-lg border ${rarityStyle.bg}`}
                      >
                        {rarityStyle.label}
                      </span>
                      {owned ? (
                        <span className="p-1 rounded-full bg-emerald-500/30 text-emerald-300 border border-emerald-400/50">
                          <Check className="w-3.5 h-3.5" />
                        </span>
                      ) : (
                        <div className="flex items-center gap-1 text-xs font-black text-slate-950 bg-yellow-400 px-2 py-0.5 rounded-lg shadow-xs">
                          <Coins className="w-3 h-3 fill-slate-950" />
                          {item.price}
                        </div>
                      )}
                    </div>

                    {/* Visual representation */}
                    <div className="my-3 flex items-center justify-center">
                      <div
                        className="w-16 h-16 rounded-2xl flex items-center justify-center shadow-inner transition-transform group-hover:scale-110 border border-white/10"
                        style={{ backgroundColor: `${item.color}30`, color: item.color }}
                      >
                        {item.category === 'hat' && <Crown className="w-8 h-8" />}
                        {item.category === 'back' && <Shield className="w-8 h-8" />}
                        {item.category === 'face' && <Smile className="w-8 h-8" />}
                        {item.category === 'shirt' && <Shirt className="w-8 h-8" />}
                        {item.category === 'aura' && <Sparkles className="w-8 h-8" />}
                      </div>
                    </div>

                    <div>
                      <h4 className="text-xs font-black text-white truncate">{item.nameRu}</h4>
                      <p className="text-[10px] text-indigo-200 line-clamp-1">{item.description}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right / Item 3D Preview & Purchase Action */}
          <div className="lg:col-span-5 bg-[#0f172a]/60 p-4 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-black text-indigo-200 uppercase tracking-wider">Примерка на аватаре:</span>
                {selectedItem && (
                  <span
                    className={`text-[10px] font-black px-2.5 py-0.5 rounded-lg border ${
                      getRarityBadge(selectedItem.rarity).bg
                    }`}
                  >
                    {getRarityBadge(selectedItem.rarity).label}
                  </span>
                )}
              </div>

              {/* 3D Preview Window */}
              <div className="h-[260px] lg:h-[300px] rounded-2xl bg-[#1e1b4b]/80 border-2 border-white/20 overflow-hidden relative shadow-inner">
                <Avatar3DPreview config={previewConfig} />
              </div>
            </div>

            {/* Selected Item Info & Purchase Buttons */}
            {selectedItem ? (
              <div className="mt-4 p-4 rounded-2xl bg-[#1e1b4b] border-2 border-white/20 space-y-3 shadow-lg">
                <div>
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-black text-white">{selectedItem.nameRu}</h3>
                    {!isOwned && (
                      <div className="flex items-center gap-1.5 text-base font-black text-yellow-400">
                        <Coins className="w-4 h-4 fill-yellow-400" />
                        {selectedItem.price.toLocaleString()}
                      </div>
                    )}
                  </div>
                  <p className="text-xs text-indigo-200 mt-1 leading-relaxed">{selectedItem.description}</p>
                </div>

                {isOwned ? (
                  <div className="p-3 bg-emerald-950/40 border-2 border-emerald-400/50 rounded-xl text-center">
                    <span className="text-xs font-black text-emerald-300 flex items-center justify-center gap-1.5 uppercase">
                      <Check className="w-4 h-4" />
                      Этот предмет уже в вашем инвентаре!
                    </span>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 pt-1">
                    <button
                      disabled={!canAfford}
                      onClick={() => handleBuy(false)}
                      className={`flex-1 py-3 px-4 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-2 uppercase tracking-wide cursor-pointer ${
                        canAfford
                          ? 'bg-yellow-400 hover:bg-yellow-300 text-slate-950 shadow-[0_4px_0_#ca8a04] active:translate-y-[2px] active:shadow-none'
                          : 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700/50'
                      }`}
                    >
                      <ShoppingBag className="w-4 h-4" />
                      {canAfford ? 'Купить предмет' : 'Недостаточно Блоксов'}
                    </button>
                    <button
                      disabled={!canAfford}
                      onClick={() => handleBuy(true)}
                      title="Купить и сразу надеть на аватара"
                      className={`py-3 px-4 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-1.5 uppercase cursor-pointer ${
                        canAfford
                          ? 'bg-gradient-to-r from-emerald-500 to-teal-400 text-slate-950 shadow-[0_4px_0_#065f46] hover:brightness-110 active:translate-y-[2px] active:shadow-none'
                          : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                      }`}
                    >
                      <Sparkles className="w-4 h-4" />
                      Купить и надеть
                    </button>
                  </div>
                )}
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
};
