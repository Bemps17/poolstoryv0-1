import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import type { Ball } from '../../types';
import { useBallsStore } from '../../stores/useBallsStore';
import { useReplayStore, replayStarted } from '../../stores/useReplayStore';
import { STRIDE } from '../../physics';
import { replayFrame } from '../../utils/replayDraw';

const BALL_COLORS: Record<string, string> = {
  white: '#f4f1e8',
  yellow: '#f2c230',
  blue: '#1e40af',
  red: '#d2342b',
  purple: '#7c3aed',
  orange: '#ea580c',
  green: '#16a34a',
  brown: '#92400e',
  black: '#121212',
  pink: '#ec4899',
};

/** Six spots on the cue ball, on the axes. */
const SPOTS: [number, number, number][] = [
  [1, 0, 0],
  [-1, 0, 0],
  [0, 1, 0],
  [0, -1, 0],
  [0, 0, 1],
  [0, 0, -1],
];
const UP = new THREE.Vector3(0, 1, 0);
/** Turns a spherical cap (built around +Y) so that it faces outwards along d. */
const SPOT_TURNS = SPOTS.map((d) => new THREE.Quaternion().setFromUnitVectors(UP, new THREE.Vector3(...d)));

interface Ball3DProps {
  ball: Ball;
  tableWidth: number;
  tableHeight: number;
  ballRadius: number;
  /** Called when a drag starts and ends, so the camera controls can pause. */
  onDragChange: (active: boolean) => void;
}

/**
 * A ball on the 3D table. Table frame → scene: x along the length (scene X),
 * y across (scene Z). It can be dragged on the cloth with a finger.
 */
export function Ball3D({ ball, tableWidth, tableHeight, ballRadius, onDragChange }: Ball3DProps) {
  const drag = useRef<{ moved: boolean } | null>(null);
  const plane = useMemo(() => new THREE.Plane(new THREE.Vector3(0, 1, 0), -ballRadius), [ballRadius]);
  const hit = useMemo(() => new THREE.Vector3(), []);

  const group = useRef<THREE.Group>(null);
  const spin = useRef<THREE.Group>(null);

  const x = (ball.x - 0.5) * tableWidth;
  const z = (ball.y - 0.5) * tableHeight;

  // Shot replay: position and rotation come from the physics recording, frame by frame
  useFrame(() => {
    const g = group.current;
    const s = spin.current;
    if (!g || !s) return;
    const replay = useReplayStore.getState();
    const i = replay.record ? replay.record.balls.findIndex((b) => b.id === ball.id) : -1;
    if (!replay.record || i < 0 || replay.origin !== useBallsStore.getState().balls || !replayStarted(replay)) {
      g.position.set(x, ballRadius, z);
      g.visible = true;
      s.quaternion.identity();
      return;
    }
    const f = replayFrame(replay.record, replay.t);
    const o = i * STRIDE;
    g.position.set((f[o] - 0.5) * tableWidth, ballRadius, (f[o + 1] - 0.5) * tableHeight);
    g.visible = f[o + 6] < 0.5;
    // Physics frame (X along, Y = width·(1 − y), Z up) → scene (X along, Y up, Z = y): a −90° turn about X
    s.quaternion.set(f[o + 3], f[o + 5], -f[o + 4], f[o + 2]);
  });

  const onPointerDown = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    (e.target as Element).setPointerCapture(e.pointerId);
    drag.current = { moved: false };
    onDragChange(true);
  };

  const onPointerMove = (e: ThreeEvent<PointerEvent>) => {
    if (!drag.current) return;
    e.stopPropagation();
    if (!e.ray.intersectPlane(plane, hit)) return;
    const mx = ballRadius / tableWidth;
    const my = ballRadius / tableHeight;
    const nx = Math.min(1 - mx, Math.max(mx, hit.x / tableWidth + 0.5));
    const ny = Math.min(1 - my, Math.max(my, hit.z / tableHeight + 0.5));
    drag.current.moved = true;
    useBallsStore.getState().updateBall(ball.id, nx, ny);
  };

  const onPointerUp = (e: ThreeEvent<PointerEvent>) => {
    if (!drag.current) return;
    e.stopPropagation();
    (e.target as Element).releasePointerCapture(e.pointerId);
    if (drag.current.moved) useBallsStore.getState().saveToHistory();
    drag.current = null;
    onDragChange(false);
  };

  const color = BALL_COLORS[ball.type] || '#ffffff';

  return (
    <group
      ref={group}
      position={[x, ballRadius, z]}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
    >
      <group ref={spin}>
        <mesh castShadow>
          <sphereGeometry args={[ballRadius, 48, 48]} />
          <meshPhysicalMaterial color={color} roughness={0.12} metalness={0} clearcoat={1} clearcoatRoughness={0.05} />
        </mesh>
        {/* Spots on the cue ball, like a training ball, so its spin can be seen during a replay */}
        {ball.type === 'white' &&
          SPOT_TURNS.map((q, k) => (
            <mesh key={k} quaternion={q}>
              {/* A thin cap of a sphere just larger than the ball: a painted spot */}
              <sphereGeometry args={[ballRadius * 1.004, 20, 3, 0, Math.PI * 2, 0, 0.21]} />
              <meshStandardMaterial color="#c8322b" roughness={0.3} />
            </mesh>
          ))}
      </group>
      {/* Larger invisible target: a ball is small under a finger */}
      <mesh visible={false}>
        <sphereGeometry args={[ballRadius * 2.4, 12, 12]} />
      </mesh>
    </group>
  );
}
