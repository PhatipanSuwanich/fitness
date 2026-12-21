import { PlusSquare, Share, X } from 'lucide-react';

interface IosInstallModalProps {
  open: boolean;
  onClose: () => void;
}

export function IosInstallModal({ open, onClose }: IosInstallModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[70] bg-slate-950/85 backdrop-blur-sm flex items-end sm:items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ios-install-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm glass-card border border-slate-700/80 rounded-3xl p-5 shadow-2xl space-y-4 animate-modal"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 id="ios-install-title" className="font-display text-base font-extrabold text-white">
              ติดตั้ง PPL Tracker ลงหน้าจอโฮม
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              เปิดใช้งานเต็มจอเหมือนแอปจริงบน iPhone / iPad
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิด"
            className="w-8 h-8 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-2.5 text-xs sm:text-sm text-slate-200">
          <div className="flex items-center gap-3 bg-slate-950/75 border border-slate-800 rounded-2xl p-3">
            <div className="w-8 h-8 rounded-xl bg-sky-500/20 text-sky-300 border border-sky-500/35 flex items-center justify-center shrink-0">
              <Share className="w-4 h-4" />
            </div>
            <div>
              <span className="font-bold text-white">1.</span> แตะปุ่ม{' '}
              <span className="font-bold text-sky-300">แชร์ (Share)</span> ด้านล่างของ Safari
            </div>
          </div>

          <div className="flex items-center gap-3 bg-slate-950/75 border border-slate-800 rounded-2xl p-3">
            <div className="w-8 h-8 rounded-xl accent-soft-bg accent-text border accent-border flex items-center justify-center shrink-0">
              <PlusSquare className="w-4 h-4" />
            </div>
            <div>
              <span className="font-bold text-white">2.</span> เลือก{' '}
              <span className="font-bold accent-text">เพิ่มไปยังหน้าจอโฮม</span> (Add to Home
              Screen)
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="w-full py-2.5 rounded-xl accent-bg text-white font-extrabold text-sm shadow-lg active:scale-[0.98] transition"
        >
          เข้าใจแล้ว
        </button>
      </div>
    </div>
  );
}
