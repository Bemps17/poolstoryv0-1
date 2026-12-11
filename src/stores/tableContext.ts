import { createContext, useContext } from 'react';
import { useBallsStore, type BallsStore } from './useBallsStore';

/**
 * Which board the table components (2D canvas, 3D scene, shot player, virtual cue ball) show.
 * By default the quick table's; the simulator provides its own board.
 */
export const TableStoreContext = createContext<BallsStore>(useBallsStore);

export const useTableStore = () => useContext(TableStoreContext);
