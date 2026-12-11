/**
 * Daily missions. Three are drawn each day from this pool.
 * "RUN" missions must be done within a single run; "TOTAL" missions accumulate during the day.
 */

export type MissionStat = 'coins' | 'distance' | 'jumps' | 'slides' | 'powerUps' | 'runs';

export interface MissionTemplate {
  id: string;
  stat: MissionStat;
  scope: 'RUN' | 'TOTAL';
  target: number;
  reward: number;
  label: string; // "{n}" is replaced by the target
}

export const MISSION_POOL: MissionTemplate[] = [
  { id: 'run_dist_500', stat: 'distance', scope: 'RUN', target: 500, reward: 120, label: 'Chạy {n}m trong một lượt' },
  { id: 'run_dist_1200', stat: 'distance', scope: 'RUN', target: 1200, reward: 300, label: 'Chạy {n}m trong một lượt' },
  { id: 'run_coins_60', stat: 'coins', scope: 'RUN', target: 60, reward: 150, label: 'Nhặt {n} xu trong một lượt' },
  { id: 'run_coins_150', stat: 'coins', scope: 'RUN', target: 150, reward: 320, label: 'Nhặt {n} xu trong một lượt' },
  { id: 'run_jumps_25', stat: 'jumps', scope: 'RUN', target: 25, reward: 120, label: 'Nhảy {n} lần trong một lượt' },
  { id: 'run_slides_15', stat: 'slides', scope: 'RUN', target: 15, reward: 120, label: 'Trượt {n} lần trong một lượt' },
  { id: 'run_power_3', stat: 'powerUps', scope: 'RUN', target: 3, reward: 150, label: 'Ăn {n} vật phẩm trong một lượt' },
  { id: 'tot_coins_400', stat: 'coins', scope: 'TOTAL', target: 400, reward: 250, label: 'Gom tổng cộng {n} xu' },
  { id: 'tot_dist_3000', stat: 'distance', scope: 'TOTAL', target: 3000, reward: 300, label: 'Chạy tổng cộng {n}m' },
  { id: 'tot_runs_5', stat: 'runs', scope: 'TOTAL', target: 5, reward: 100, label: 'Chơi {n} lượt' },
  { id: 'tot_jumps_80', stat: 'jumps', scope: 'TOTAL', target: 80, reward: 200, label: 'Nhảy tổng cộng {n} lần' },
  { id: 'tot_power_8', stat: 'powerUps', scope: 'TOTAL', target: 8, reward: 220, label: 'Ăn tổng cộng {n} vật phẩm' },
];

export const missionLabel = (m: MissionTemplate) => m.label.replace('{n}', m.target.toLocaleString('vi-VN'));

export const todayKey = () => {
  const d = new Date();
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
};

/** Deterministic pick of 3 missions for a date, with at most one per stat. */
export const pickMissionsForDay = (dateKey: string): string[] => {
  let seed = 0;
  for (const ch of dateKey) seed = (seed * 31 + ch.charCodeAt(0)) >>> 0;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const shuffled = [...MISSION_POOL];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  const picked: MissionTemplate[] = [];
  for (const m of shuffled) {
    if (picked.length === 3) break;
    if (picked.some((p) => p.stat === m.stat)) continue;
    picked.push(m);
  }
  return picked.map((m) => m.id);
};
