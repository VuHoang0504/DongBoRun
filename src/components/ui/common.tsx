import React from 'react';
import { Volume2, VolumeX, Shield, Magnet, Coffee } from 'lucide-react';
import { soundManager } from '../../utils/soundEffects';
import { useProgressStore, UpgradeType } from '../../store/useProgressStore';

export const formatNumber = (n: number) => Math.floor(n).toLocaleString('vi-VN');

/** Gold coin icon drawn in CSS so it matches the 3D coins */
export const CoinIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <span
    className={`inline-block rounded-full border-2 border-amber-700 bg-gradient-to-br from-yellow-200 via-yellow-400 to-amber-500 shadow-[inset_0_-2px_0_rgba(146,64,14,0.5)] ${className}`}
  />
);

export const WalletChip: React.FC = () => {
  const totalCoins = useProgressStore((s) => s.totalCoins);
  return (
    <div className="paper-chip px-3 py-1.5 flex items-center gap-2 font-extrabold text-lg">
      <CoinIcon />
      <span>{formatNumber(totalCoins)}</span>
    </div>
  );
};

export const MuteButton: React.FC<{ className?: string }> = ({ className = '' }) => {
  const [muted, setMuted] = React.useState(soundManager.getIsMuted());
  return (
    <button
      onClick={() => setMuted(soundManager.toggleMute())}
      className={`btn btn-paper w-11 h-11 ${className}`}
      aria-label={muted ? 'Bật âm thanh' : 'Tắt âm thanh'}
    >
      {muted ? <VolumeX className="w-5 h-5 text-red-700" /> : <Volume2 className="w-5 h-5 text-green-800" />}
    </button>
  );
};

export const POWER_INFO: Record<UpgradeType, { name: string; item: string; desc: string; color: string; Icon: React.FC<{ className?: string }> }> = {
  SHIELD: { name: 'Khiên lá dong', item: 'Bánh chưng', desc: 'Đỡ va chạm với chướng ngại vật', color: '#16a34a', Icon: Shield },
  MAGNET: { name: 'Nón lá hút xu', item: 'Nón lá', desc: 'Hút xu ở cả 3 làn về phía bạn', color: '#0284c7', Icon: Magnet },
  NITRO: { name: 'Cà phê tăng tốc', item: 'Cà phê sữa đá', desc: 'Lao vun vút, húc văng mọi thứ', color: '#ea580c', Icon: Coffee },
};

export const click = () => soundManager.playClickSound();
