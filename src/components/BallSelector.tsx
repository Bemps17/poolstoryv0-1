import { useState, useRef, useEffect } from 'react';
import { DISCIPLINES } from '../config/constants';
import { vibrate } from '../utils/helpers';
import { useSettingsStore } from '../stores/useSettingsStore';
import type { BallColor } from '../config/constants';

const BALL_GRADIENTS: Record<string, string> = {
  white: 'bg-gradient-to-br from-white to-slate-300',
  red: 'bg-gradient-to-br from-red-500 to-red-900',
  yellow: 'bg-gradient-to-br from-yellow-400 to-yellow-700',
  black: 'bg-gradient-to-br from-slate-700 to-black',
  blue: 'bg-gradient-to-br from-blue-500 to-blue-900',
  pink: 'bg-gradient-to-br from-pink-400 to-pink-800',
  green: 'bg-gradient-to-br from-green-500 to-green-900',
  brown: 'bg-gradient-to-br from-amber-600 to-amber-900',
  purple: 'bg-gradient-to-br from-purple-500 to-purple-900',
  orange: 'bg-gradient-to-br from-orange-400 to-orange-700',
};

interface BallSelectorProps {
  onAddBall: (color: BallColor) => void;
  hapticEnabled: boolean;
}

export function BallSelector({ onAddBall, hapticEnabled }: BallSelectorProps) {
  const { discipline } = useSettingsStore();
  const colors = DISCIPLINES[discipline].colors;
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);
  const [scrollLeft, setScrollLeft] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);

  // Handle keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setSelectedIndex((prev) => (prev - 1 + colors.length) % colors.length);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        setSelectedIndex((prev) => (prev + 1) % colors.length);
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onAddBall(colors[selectedIndex]);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [colors, selectedIndex, onAddBall]);

  // Scroll selected item into view
  useEffect(() => {
    const selectedItem = itemRefs.current[selectedIndex];
    if (selectedItem && containerRef.current) {
      const container = containerRef.current;
      const containerRect = container.getBoundingClientRect();
      const itemRect = selectedItem.getBoundingClientRect();
      
      if (itemRect.left < containerRect.left || itemRect.right > containerRect.right) {
        selectedItem.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
      }
    }
  }, [selectedIndex]);

  // Touch/Mouse drag handlers
  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    setStartX(e.pageX - (containerRef.current?.offsetLeft || 0));
    setScrollLeft(containerRef.current?.scrollLeft || 0);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    setIsDragging(true);
    setStartX(e.touches[0].pageX - (containerRef.current?.offsetLeft || 0));
    setScrollLeft(containerRef.current?.scrollLeft || 0);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    e.preventDefault();
    const x = e.pageX - (containerRef.current?.offsetLeft || 0);
    const walk = (x - startX) * 2;
    if (containerRef.current) {
      containerRef.current.scrollLeft = scrollLeft - walk;
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging) return;
    const x = e.touches[0].pageX - (containerRef.current?.offsetLeft || 0);
    const walk = (x - startX) * 2;
    if (containerRef.current) {
      containerRef.current.scrollLeft = scrollLeft - walk;
    }
  };

  const handleEnd = () => {
    setIsDragging(false);
  };

  const handleBallClick = (color: BallColor, index: number) => {
    if (hapticEnabled) vibrate(5);
    setSelectedIndex(index);
    onAddBall(color);
  };

  return (
    <div className="relative flex-1 max-w-[140px] xs:max-w-[160px] sm:max-w-[200px] md:max-w-xs lg:max-w-sm ball-selector-container">
      {/* Swipe indicator */}
      <div className="absolute -top-0.5 left-0 right-0 flex justify-center gap-0.5 z-10">
        {colors.map((_unused: BallColor, i: number) => (
          <div
            key={i}
            className={`h-0.5 w-2 xs:w-3 sm:w-4 rounded-full transition-all ${
              i === selectedIndex ? 'bg-[#00a2ff]' : 'bg-slate-600'
            }`}
          />
        ))}
      </div>

      {/* Scrollable container */}
      <div
        ref={containerRef}
        className="flex overflow-x-auto no-scrollbar bg-slate-800/40 p-1 xs:p-1.5 sm:p-2 rounded-xl sm:rounded-2xl border border-slate-700/50 select-none cursor-grab active:cursor-grabbing"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleEnd}
        onMouseLeave={handleEnd}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleEnd}
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        {colors.map((color: BallColor, index: number) => (
          <button
            key={color}
            ref={(el) => {
              itemRefs.current[index] = el;
            }}
            onClick={() => handleBallClick(color, index)}
            className={`flex-shrink-0 w-7 h-7 xs:w-8 xs:h-8 sm:w-9 sm:h-9 md:w-10 md:h-10 lg:w-11 lg:h-11 rounded-full shadow-lg ring-2 transition-all mx-0.5 xs:mx-1 first:ml-0.5 xs:first:ml-1 sm:first:ml-2 last:mr-0.5 xs:last:mr-1 sm:last:mr-2 ball-selector-button ${
              index === selectedIndex
                ? 'ring-[#00a2ff] scale-110'
                : 'ring-white/20 hover:ring-white/40'
            } ${BALL_GRADIENTS[color] || 'bg-slate-400'}`}
            aria-label={`Ajouter bille ${color}`}
            style={{ touchAction: 'pan-y' }}
          >
            <span className="sr-only">{color}</span>
          </button>
        ))}
      </div>

      {/* Side swipe hints */}
      <div className="absolute -left-0.5 sm:-left-2 top-1/2 -translate-y-1/2 text-slate-500 text-[8px] xs:text-[10px] sm:text-xs opacity-50 pointer-events-none">
        ←
      </div>
      <div className="absolute -right-0.5 sm:-right-2 top-1/2 -translate-y-1/2 text-slate-500 text-[8px] xs:text-[10px] sm:text-xs opacity-50 pointer-events-none">
        →
      </div>
    </div>
  );
}
