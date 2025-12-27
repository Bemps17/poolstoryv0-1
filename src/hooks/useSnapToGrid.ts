import { useCallback, useMemo } from 'react';
import { useSettingsStore } from '../stores/useSettingsStore';

interface GridConfig {
  enabled: boolean;
  size: number; // Grid size in percentage (0-1)
  showGrid: boolean;
  snapToCenter: boolean;
  snapToEdges: boolean;
}

interface Point {
  x: number;
  y: number;
}

export function useSnapToGrid(config: Partial<GridConfig> = {}) {
  const { snapToGrid, showGuides } = useSettingsStore();
  
  // Default grid configuration
  const gridConfig: GridConfig = useMemo(() => ({
    enabled: snapToGrid ?? false,
    size: 0.025, // 2.5% of table width/height
    showGrid: showGuides ?? false,
    snapToCenter: true,
    snapToEdges: true,
    ...config
  }), [snapToGrid, showGuides, config]);

  // Snap a point to the grid
  const snapPoint = useCallback((point: Point): Point => {
    if (!gridConfig.enabled) return point;

    const { size, snapToCenter, snapToEdges } = gridConfig;
    let { x, y } = point;

    // Snap to grid lines
    x = Math.round(x / size) * size;
    y = Math.round(y / size) * size;

    // Snap to center (0.5, 0.5) if close enough
    if (snapToCenter) {
      const distToCenter = Math.sqrt(Math.pow(x - 0.5, 2) + Math.pow(y - 0.5, 2));
      if (distToCenter < size * 0.5) {
        x = 0.5;
        y = 0.5;
      }
    }

    // Snap to edges
    if (snapToEdges) {
      // Left edge
      if (x < size) x = 0.05;
      // Right edge
      if (x > 1 - size) x = 0.95;
      // Top edge
      if (y < size) y = 0.05;
      // Bottom edge
      if (y > 1 - size) y = 0.95;
    }

    // Constrain within bounds
    x = Math.max(0.05, Math.min(0.95, x));
    y = Math.max(0.05, Math.min(0.95, y));

    return { x, y };
  }, [gridConfig]);

  // Get grid lines for rendering
  const getGridLines = useCallback(() => {
    if (!gridConfig.enabled || !gridConfig.showGrid) return [];

    const { size } = gridConfig;
    const lines: Array<{ start: Point; end: Point; type: 'major' | 'minor' }> = [];

    // Vertical lines
    for (let x = 0; x <= 1; x += size) {
      lines.push({
        start: { x, y: 0 },
        end: { x, y: 1 },
        type: x === 0.5 ? 'major' : 'minor'
      });
    }

    // Horizontal lines
    for (let y = 0; y <= 1; y += size) {
      lines.push({
        start: { x: 0, y },
        end: { x: 1, y },
        type: y === 0.5 ? 'major' : 'minor'
      });
    }

    return lines;
  }, [gridConfig]);

  // Get snap points (centers, pockets, etc.)
  const getSnapPoints = useCallback((): Array<{ point: Point; type: string; radius?: number }> => {
    if (!gridConfig.enabled) return [];

    const points: Array<{ point: Point; type: string; radius?: number }> = [];

    // Center point
    if (gridConfig.snapToCenter) {
      points.push({
        point: { x: 0.5, y: 0.5 },
        type: 'center',
        radius: gridConfig.size * 2
      });
    }

    // Pocket positions (standard pool table)
    const pocketPositions = [
      { x: 0.05, y: 0.05 }, // Top-left
      { x: 0.5, y: 0.05 },  // Top-middle
      { x: 0.95, y: 0.05 }, // Top-right
      { x: 0.05, y: 0.95 }, // Bottom-left
      { x: 0.5, y: 0.95 },  // Bottom-middle
      { x: 0.95, y: 0.95 }, // Bottom-right
    ];

    if (gridConfig.snapToEdges) {
      pocketPositions.forEach((pos) => {
        points.push({
          point: pos,
          type: 'pocket',
          radius: gridConfig.size * 1.5
        });
      });
    }

    return points;
  }, [gridConfig]);

  // Check if a point is near a snap point
  const getNearestSnapPoint = useCallback((point: Point): Point | null => {
    if (!gridConfig.enabled) return null;

    const snapPoints = getSnapPoints();
    const threshold = gridConfig.size;

    for (const snapPoint of snapPoints) {
      const dist = Math.sqrt(
        Math.pow(point.x - snapPoint.point.x, 2) + 
        Math.pow(point.y - snapPoint.point.y, 2)
      );
      
      if (dist < threshold) {
        return snapPoint.point;
      }
    }

    return null;
  }, [gridConfig, getSnapPoints]);

  return {
    snapPoint,
    getGridLines,
    getSnapPoints,
    getNearestSnapPoint,
    config: gridConfig
  };
}
