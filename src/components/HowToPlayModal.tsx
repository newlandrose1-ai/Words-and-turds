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
    { key: 'F / Fart', desc: 'Gas boost + cool down crimson cheeks.' },
    { key: 'S / Smack', desc: 'Tap cheeks for bonus points or risk dropping.' },
    { key: 'Shift / Spread', desc: 'Clutch quick-cut to relieve high tension.' },
    { key: 'Enter / Snip', desc: 'Clean cut before water or snapping.' }
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-2 sm:p-4 bg-black/75 backdrop-blur-xs">
      <div className="bg-[#1e1a17] rounded-2xl max-w-md w-full p-4 sm:p-5 shadow-2xl border-2 border-[#3a3129] text-[#f3ede2] space-y-3 my-auto">
        <div className="flex items-center justify-between pb-2 border-b border-[#332b24]">
          <h3 className="text-lg font-display font-extrabold">Controls</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close controls"
            className="min-w-[40px] min-h-[40px] flex items-center justify-center text-[#a89f91] hover:text-[#f3ede2] rounded-lg hover:bg-[#2a231d] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="divide-y divide-[#332b24] text-xs">
          {controls.map((item) => (
            <div key={item.key} className="py-2 flex items-baseline justify-between gap-3">
              <span className="font-mono font-bold text-amber-400 shrink-0">{item.key}</span>
              <span className="text-[#d6cfc2] text-right">{item.desc}</span>
            </div>
          ))}
        </div>

        <div className="p-2.5 bg-[#161310] rounded-xl border border-[#332b24] text-[11px] text-[#a89f91] flex items-start gap-2">
          <ShieldCheck className="w-4 h-4 text-lime-500 shrink-0 mt-0.5" />
          <span>
            Receive-only RF monitoring: This app observes radio-frequency activity only. It does not block, jam, or transmit signals.
          </span>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="w-full min-h-[44px] rounded-xl font-display font-extrabold bg-amber-500 hover:bg-amber-400 text-stone-950 text-sm transition-colors cursor-pointer"
        >
          Back
        </button>
      </div>
    </div>
  );
};
