import { useEffect } from 'react';
import { useBallsStore } from '../stores/useBallsStore';
import { useSettingsStore } from '../stores/useSettingsStore';

export function useKeyboardShortcuts() {
  const { undo, redo, clearBalls, canUndo, canRedo } = useBallsStore();
  const { toggle3D, toggleTV, toggleGuides } = useSettingsStore();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Only trigger shortcuts when not typing in inputs
      if ((e.target as HTMLElement)?.tagName === 'INPUT' || (e.target as HTMLElement)?.tagName === 'TEXTAREA') {
        return;
      }

      // Ctrl/Cmd + Z: Undo
      if ((e.ctrlKey || e.metaKey) && e.key === 'z' && !e.shiftKey) {
        e.preventDefault();
        if (canUndo()) {
          undo();
        }
      }

      // Ctrl/Cmd + Shift + Z or Ctrl/Cmd + Y: Redo
      if ((e.ctrlKey || e.metaKey) && (e.key === 'y' || (e.key === 'z' && e.shiftKey))) {
        e.preventDefault();
        if (canRedo()) {
          redo();
        }
      }

      // Ctrl/Cmd + K: Clear table
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        clearBalls();
      }

      // Ctrl/Cmd + 3: Toggle 3D
      if ((e.ctrlKey || e.metaKey) && e.key === '3') {
        e.preventDefault();
        toggle3D();
      }

      // Ctrl/Cmd + T: Toggle TV mode
      if ((e.ctrlKey || e.metaKey) && e.key === 't') {
        e.preventDefault();
        toggleTV();
      }

      // Ctrl/Cmd + G: Toggle guides
      if ((e.ctrlKey || e.metaKey) && e.key === 'g') {
        e.preventDefault();
        toggleGuides();
      }

      // Escape: Close any open menus/modals
      if (e.key === 'Escape') {
        // Could be used to close sidebar, context menu, etc.
        document.dispatchEvent(new CustomEvent('closeAllMenus'));
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [undo, redo, canUndo, canRedo, clearBalls, toggle3D, toggleTV, toggleGuides]);
}
