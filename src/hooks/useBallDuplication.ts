import { useEffect, useCallback, useState } from 'react';
import { useBallsStore } from '../stores/useBallsStore';
import { useSettingsStore } from '../stores/useSettingsStore';
import { vibrate } from '../utils/helpers';

export function useBallDuplication() {
  const { duplicateBall, balls } = useBallsStore();
  const { hapticEnabled } = useSettingsStore();
  const [selectedBallId, setSelectedBallId] = useState<string | null>(null);

  // Handle keyboard shortcut for duplication
  const handleDuplicate = useCallback((ballId?: string) => {
    const idToDuplicate = ballId || selectedBallId;
    if (idToDuplicate) {
      if (hapticEnabled) vibrate(5);
      duplicateBall(idToDuplicate);
    }
  }, [selectedBallId, duplicateBall, hapticEnabled]);

  // Keyboard event handler
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ctrl+D or Cmd+D to duplicate selected ball
      if ((e.ctrlKey || e.metaKey) && e.key === 'd') {
        e.preventDefault();
        handleDuplicate();
      }
      
      // Escape to deselect
      if (e.key === 'Escape') {
        setSelectedBallId(null);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleDuplicate]);

  // Quick duplicate with offset (for patterns)
  const quickDuplicatePattern = useCallback((ballId: string, count: number, offsetX: number = 0.05, offsetY: number = 0) => {
    const ball = balls.find(b => b.id === ballId);
    if (!ball) return;

    if (hapticEnabled) vibrate([5, 10, 5]);

    // Create duplicates in a line
    for (let i = 1; i <= count; i++) {
      setTimeout(() => {
        duplicateBall(ballId, offsetX * i, offsetY * i);
      }, i * 50); // Stagger the creation for visual effect
    }
  }, [balls, duplicateBall, hapticEnabled]);

  // Duplicate in circle pattern
  const duplicateInCircle = useCallback((ballId: string, radius: number = 0.1, count: number = 6) => {
    const ball = balls.find(b => b.id === ballId);
    if (!ball) return;

    if (hapticEnabled) vibrate([5, 10, 5]);

    for (let i = 0; i < count; i++) {
      const angle = (i * 2 * Math.PI) / count;
      const offsetX = Math.cos(angle) * radius;
      const offsetY = Math.sin(angle) * radius;
      
      setTimeout(() => {
        duplicateBall(ballId, offsetX, offsetY);
      }, i * 50);
    }
  }, [balls, duplicateBall, hapticEnabled]);

  return {
    selectedBallId,
    setSelectedBallId,
    handleDuplicate,
    quickDuplicatePattern,
    duplicateInCircle
  };
}
