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
    <div className="relative flex-1 max-w-[90px] xs:max-w-[110px] sm:max-w-[160px] md:max-w-xs lg:max-w-sm ball-selector-container">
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
        className="flex overflow-x-auto no-scrollbar bg-slate-800/40 p-0.5 xs:p-1 sm:p-2 rounded-xl sm:rounded-2xl border border-slate-700/50 select-none cursor-grab active:cursor-grabbing"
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
            className={`flex-shrink-0 w-6 h-6 xs:w-7 xs:h-7 sm:w-9 sm:h-9 md:w-11 md:h-11 lg:w-12 lg:h-12 min-w-[24px] min-h-[24px] xs:min-w-[28px] xs:min-h-[28px] sm:min-w-[36px] sm:min-h-[36px] rounded-full shadow-lg ring-1 xs:ring-2 transition-all mx-0.5 xs:mx-0.5 sm:mx-1 first:ml-0.5 xs:first:ml-0.5 sm:first:ml-2 last:mr-0.5 xs:last:mr-0.5 sm:last:mr-2 ball-selector-button focus:outline-none focus:ring-2 xs:focus:ring-4 focus:ring-blue-400/50 ${
              index === selectedIndex
                ? 'ring-[#00a2ff] scale-110'
                : 'ring-white/20 hover:ring-white/40'
            } ${BALL_GRADIENTS[color] || 'bg-slate-400'}`}
            aria-label={`Ajouter bille ${color}`}
            aria-pressed={index === selectedIndex}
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
