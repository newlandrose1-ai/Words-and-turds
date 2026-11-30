import React from 'react';
import { X, ShieldCheck } from 'lucide-react';

interface HowToPlayModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const HowToPlayModal: React.FC<HowToPlayModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  const controls = [
    { key: 'Space / Hold Push', desc: 'Extend specimen. Watch cheek blush & tremor.' },
    { key: 'F / Fart', desc: 'Gas boost + cool down strained cheeks.' },
    { key: 'S / Smack', desc: 'Tap cheeks for bonus points or risk dropping.' },
    { key: 'Shift / Spread', desc: 'Clutch quick-cut to relieve high tension.' },
    { key: 'Enter / Snip', desc: 'Clean cut before water or snapping.' }
  ];

  return (
    <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center p-2 sm:p-4 bg-[#2b211c]/55 backdrop-blur-xs">
      <div className="plaque-panel rounded-3xl max-w-md w-full p-5 text-[#2b211c] space-y-3.5 my-auto">
        <div className="flex items-center justify-between pb-2 border-b-2 border-[#cbb8a0]">
          <h3 className="text-xl font-display font-bold">Controls</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close controls"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center text-[#5c4a40] hover:text-[#2b211c] rounded-xl hover:bg-[#f6c5af]/40 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="divide-y divide-[#dfd0ba] text-xs">
          {controls.map((item) => (
            <div key={item.key} className="py-2.5 flex items-baseline justify-between gap-3">
              <span className="font-mono font-extrabold text-[#b4473a] shrink-0">{item.key}</span>
              <span className="text-[#4a3931] font-semibold text-right">{item.desc}</span>
            </div>
          ))}
        </div>

        <div className="p-3 bg-[#deefe9] rounded-2xl border-2 border-[#7b9a8e] text-[11px] text-[#2b211c] flex items-start gap-2">
          <ShieldCheck className="w-4 h-4 text-[#2c6b3f] shrink-0 mt-0.5" />
          <span>
            Receive-only RF monitoring: This app observes radio-frequency activity only. It does not block, jam, or transmit signals.
          </span>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="plaque-btn-coral w-full min-h-[48px] rounded-xl font-display font-bold text-base transition-all cursor-pointer"
        >
          Back
        </button>
      </div>
    </div>
  );
};
