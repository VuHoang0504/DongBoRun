import React from 'react';
import { useGameStore } from '../../store/useGameStore';
import { Trophy, RotateCcw, Home, Sparkles } from 'lucide-react';

export const GameOverModal: React.FC = () => {
  const { score, highScore, coins, distance, startGame, resetGame } = useGameStore();

  const isNewHighScore = score > 0 && score >= highScore;

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-lg animate-fade-in pointer-events-auto">
      <div className="dong-bo-card p-6 md:p-8 rounded-3xl max-w-md w-full text-center border-amber-400/50 shadow-2xl relative overflow-hidden">
        {/* New High Score Sparkle Banner */}
        {isNewHighScore && (
          <div className="inline-flex items-center gap-1.5 px-4 py-1 rounded-full bg-amber-500/20 border border-amber-400 text-amber-300 text-xs font-black mb-4 animate-bounce">
            <Sparkles className="w-4 h-4 fill-amber-300" /> KỶ LỤC MỚI XÁC LẬP!
          </div>
        )}

        <h2 className="text-3xl md:text-4xl font-black text-red-500 tracking-tight uppercase mb-1">
          HẾT LƯỢT CHẠY!
        </h2>
        <p className="text-sm text-slate-300 mb-6">Tèo đã bị va vấp chướng ngại vật rồi!</p>

        {/* Stats Grid */}
        <div className="grid grid-cols-3 gap-3 mb-6">
          <div className="bg-slate-800/80 p-3 rounded-2xl border border-slate-700/60">
            <div className="text-[10px] uppercase text-slate-400 font-bold mb-1">Điểm Số</div>
            <div className="text-lg font-black text-amber-400">{score.toLocaleString()}</div>
          </div>
          <div className="bg-slate-800/80 p-3 rounded-2xl border border-slate-700/60">
            <div className="text-[10px] uppercase text-slate-400 font-bold mb-1">Tiền Vàng</div>
            <div className="text-lg font-black text-yellow-400">🪙 {coins}</div>
          </div>
          <div className="bg-slate-800/80 p-3 rounded-2xl border border-slate-700/60">
            <div className="text-[10px] uppercase text-slate-400 font-bold mb-1">Quãng Đường</div>
            <div className="text-lg font-black text-emerald-400">{Math.floor(distance)}m</div>
          </div>
        </div>

        {/* High Score Row */}
        <div className="bg-amber-950/40 p-3 rounded-2xl border border-amber-500/30 flex items-center justify-between mb-6">
          <span className="flex items-center gap-2 text-xs font-bold text-amber-300">
            <Trophy className="w-4 h-4 text-amber-400" /> Kỷ lục cao nhất
          </span>
          <span className="text-base font-black text-white">{highScore.toLocaleString()}</span>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col gap-3">
          <button
            onClick={startGame}
            className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-black text-xl shadow-lg shadow-amber-500/30 flex items-center justify-center gap-3 cursor-pointer active:scale-95 transition-transform"
          >
            <RotateCcw className="w-6 h-6" /> CHẠY LẠI
          </button>

          <button
            onClick={resetGame}
            className="w-full py-3 px-5 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-sm flex items-center justify-center gap-2 cursor-pointer active:scale-95 transition-transform border border-slate-700"
          >
            <Home className="w-4 h-4" /> VỀ MÀN HÌNH CHÍNH
          </button>
        </div>
      </div>
    </div>
  );
};
