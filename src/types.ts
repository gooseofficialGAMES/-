export type Rarity = 'common' | 'rare' | 'epic' | 'legendary' | 'mythic';

export interface BodyColors {
  head: string;
  torso: string;
  leftArm: string;
  rightArm: string;
  leftLeg: string;
  rightLeg: string;
}

export interface AvatarConfig {
  bodyColors: BodyColors;
  face: string;
  hat: string;
  backAccessory: string;
  shirtPattern: string;
  auraEffect: string;
  scale: {
    height: number;
    width: number;
    headScale: number;
  };
}

export interface ShopItem {
  id: string;
  name: string;
  nameRu: string;
  category: 'hat' | 'back' | 'face' | 'shirt' | 'aura' | 'skin';
  price: number;
  rarity: Rarity;
  description: string;
  iconName: string;
  color: string;
  previewDetails?: string;
  meshType?: string;
}

export interface UserStats {
  obbyCompletions: number;
  obbyBestTime: number; // seconds
  arenaKills: number;
  arenaHighestWave: number;
  tycoonTotalEarned: number;
  tycoonLevel: number;
  playTimeMinutes: number;
}

export interface UserAccount {
  id: string;
  username: string;
  displayName: string;
  isGuest: boolean;
  coins: number;
  gems: number;
  level: number;
  xp: number;
  avatar: AvatarConfig;
  inventory: string[]; // Item IDs
  equippedItems: {
    hat?: string;
    backAccessory?: string;
    face?: string;
    shirtPattern?: string;
    auraEffect?: string;
  };
  stats: UserStats;
  createdAt: number;
  lastDailyRewardClaim?: number;
}

export type GameModeId = 'lobby' | 'obby' | 'arena' | 'tycoon';

export interface ChatMessage {
  id: string;
  sender: string;
  text: string;
  isSystem?: boolean;
  isGuest?: boolean;
  time: string;
  color?: string;
}

export interface LeaderboardEntry {
  id: string;
  username: string;
  displayName: string;
  isGuest: boolean;
  score: number;
  level: number;
  badge?: string;
}
