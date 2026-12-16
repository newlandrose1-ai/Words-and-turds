import React, { useEffect } from 'react';
import { ComposedMealProfile, PlayerSkinId, SnipRecord } from '../types/game';
import { RotatableSpecimenStage } from './RotatableSpecimenStage';

interface SpecimenInspectModalProps {
  isOpen: boolean;
  onClose: () => void;
  mealProfile: ComposedMealProfile;
  playerSkinId?: PlayerSkinId;
  latestRecord?: SnipRecord | null;
  onEditLoadout: () => void;
  onStartPrecisionTrial: () => void;
  onSelectStarter?: (sideId: string) => void;
}

export const SpecimenInspectModal: React.FC<SpecimenInspectModalProps> = ({
  isOpen,
  onClose,
  mealProfile,
  playerSkinId = 'ol_nancy',
  latestRecord,
  onEditLoadout,
  onStartPrecisionTrial,
  onSelectStarter
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Full-screen Poop Inspection Mode"
      className="fixed inset-x-0 lg:left-56 top-0 lg:top-13 bottom-16 lg:bottom-0 z-[45]"
    >
      <RotatableSpecimenStage
        mealProfile={mealProfile}
        playerSkinId={playerSkinId}
        variant="fullscreen"
        active={isOpen}
        latestRecord={latestRecord}
        onClose={onClose}
        onEditLoadout={onEditLoadout}
        onStartPrecisionTrial={onStartPrecisionTrial}
        onSelectStarter={onSelectStarter}
        className="w-full h-full"
      />
    </div>
  );
};
