/**
 * Playable chibi farmer characters.
 *
 * Each character is drawn by `ChibiFarmer` from this description. `modelUrl` is reserved
 * for an optional rigged GLB (CC0 pack) that can replace the procedural body later.
 */

export type CharacterId = 'teo' | 'na' | 'baba' | 'bitu';
export type HairStyle = 'short' | 'bun' | 'braid' | 'grayBun';
export type Accessory = 'nonLa' | 'khanRan' | 'donGanh' | 'roiTre' | 'khanDo';

export interface CharacterPerk {
  /** Short Vietnamese label shown in the UI */
  label: string;
  magnetBonus?: number; // extra seconds
  nitroBonus?: number; // extra seconds
  shieldHits?: number; // number of hits a bánh chưng absorbs
  coinBonus?: number; // extra score per coin
}

export interface CharacterDef {
  id: CharacterId;
  name: string;
  title: string;
  description: string;
  price: number;
  skin: string;
  hair: string;
  hairStyle: HairStyle;
  shirt: string;
  shirtTrim: string;
  pants: string;
  shoes: string;
  hatColor: string;
  hatStrap: string;
  accessories: Accessory[];
  /** Overall body scale: kids are smaller */
  scale: number;
  perk: CharacterPerk;
  /** Accent colour for UI cards */
  accent: string;
  modelUrl?: string;
}

export const CHARACTERS: CharacterDef[] = [
  {
    id: 'teo',
    name: 'Tèo',
    title: 'Bé chăn trâu',
    description: 'Cậu bé lém lỉnh cầm roi tre, chạy theo đàn trâu khắp cánh đồng.',
    price: 0,
    skin: '#f2c79b',
    hair: '#1f1712',
    hairStyle: 'short',
    shirt: '#9a5b2e',
    shirtTrim: '#6b3d1d',
    pants: '#2f3b52',
    shoes: '#3b2a1e',
    hatColor: '#f1d27a',
    hatStrap: '#7c4a1e',
    accessories: ['nonLa', 'roiTre'],
    scale: 0.92,
    perk: { label: 'Mỗi đồng xu +10 điểm', coinBonus: 10 },
    accent: '#f59e0b',
  },
  {
    id: 'na',
    name: 'Na',
    title: 'Cô gái nón lá',
    description: 'Áo bà ba trắng, nón lá quai đỏ — nhanh nhẹn như cánh cò.',
    price: 1500,
    skin: '#f6d0ad',
    hair: '#16100c',
    hairStyle: 'braid',
    shirt: '#f8f5ec',
    shirtTrim: '#d9cdb4',
    pants: '#1d1d24',
    shoes: '#7a2e2e',
    hatColor: '#f5df9a',
    hatStrap: '#dc2626',
    accessories: ['nonLa', 'khanDo'],
    scale: 0.96,
    perk: { label: 'Nón lá hút xu lâu hơn 2 giây', magnetBonus: 2 },
    accent: '#ef4444',
  },
  {
    id: 'baba',
    name: 'Bác Ba',
    title: 'Lão nông Nam Bộ',
    description: 'Áo bà ba đen, khăn rằn quấn cổ — vững như cây cau đầu ngõ.',
    price: 3000,
    skin: '#d9a271',
    hair: '#2b2622',
    hairStyle: 'short',
    shirt: '#24242b',
    shirtTrim: '#3a3a44',
    pants: '#1b1b20',
    shoes: '#3b2a1e',
    hatColor: '#e9cf86',
    hatStrap: '#4b3621',
    accessories: ['khanRan', 'nonLa'],
    scale: 1.04,
    perk: { label: 'Bánh chưng đỡ được 2 lần va chạm', shieldHits: 2 },
    accent: '#22c55e',
  },
  {
    id: 'bitu',
    name: 'Bà Tư',
    title: 'Bà bán hàng gánh',
    description: 'Đòn gánh trên vai, bước chân thoăn thoắt ra chợ phiên.',
    price: 5000,
    skin: '#e8b58a',
    hair: '#9ca3af',
    hairStyle: 'grayBun',
    shirt: '#7c3aed',
    shirtTrim: '#5b21b6',
    pants: '#1f1b2e',
    shoes: '#4a3424',
    hatColor: '#f0d58e',
    hatStrap: '#6d28d9',
    accessories: ['donGanh', 'nonLa'],
    scale: 1.0,
    perk: { label: 'Cà phê sữa đá kéo dài thêm 1.5 giây', nitroBonus: 1.5 },
    accent: '#a855f7',
  },
];

export const getCharacter = (id: CharacterId): CharacterDef =>
  CHARACTERS.find((c) => c.id === id) ?? CHARACTERS[0];
