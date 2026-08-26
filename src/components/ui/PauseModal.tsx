import React from 'react';
import { useGameStore } from '../../store/useGameStore';
import { Play, Home, RotateCcw } from 'lucide-react';

export const PauseModal: React.FC = () => {
  const { resumeGame, resetGame, startGame } = useGameStore();

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-md animate-fade-in pointer-events-auto">
      <div className="dong-bo-card p-6 md:p-8 rounded-3xl max-w-sm w-full text-center border-amber-400/50 shadow-2xl relative">
        <h2 className="text-3xl font-black text-white gold-gradient-text uppercase mb-2">
          TẠM DỪNG
        </h2>
        <p className="text-sm text-slate-300 mb-6">Cuộc chạy trốn đang được giữ lại...</p>

        <div className="flex flex-col gap-3">
          <button
            onClick={resumeGame}
            className="w-full py-3.5 px-5 rounded-2xl bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-black text-lg shadow-lg flex items-center justify-center gap-2 cursor-pointer active:scale-95 transition-transform"
          >
            <Play className="w-5 h-5 fill-slate-950" /> TIẾP TỤC CHẠY
          </button>

          <button
            onClick={startGame}
            className="w-full py-3 px-5 rounded-2xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-base flex items-center justify-center gap-2 cursor-pointer active:scale-95 transition-transform border border-slate-700"
          >
            <RotateCcw className="w-5 h-5" /> CHẠY LẠI TỪ ĐẦU
          </button>

          <button
            onClick={resetGame}
            className="w-full py-3 px-5 rounded-2xl bg-slate-800/60 hover:bg-slate-800 text-slate-300 font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer active:scale-95 transition-transform"
          >
            <Home className="w-4 h-4" /> VỀ MAN HÌNH CHÍNH
          </button>
        </div>
      </div>
    </div>
  );
};
