import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import type { Ball } from '../../types';
import type { BallsStore } from '../../stores/useBallsStore';
import { useReplayStore, replayStarted } from '../../stores/useReplayStore';
import { STRIDE } from '../../physics';
import { replayFrame } from '../../utils/replayDraw';
import { ROLL_MARKS } from '../../utils/rollMarks';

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

const UP = new THREE.Vector3(0, 1, 0);
/**
 * Turning marks (utils/rollMarks), from the physics frame (X along, Y across, Z up) to the scene
 * (X along, Y up, Z = −physics Y): each mark is a cap facing its direction.
 */
const MARK_TURNS = Object.fromEntries(
  Object.entries(ROLL_MARKS).map(([type, set]) => [
    type,
    set.dirs.map(([x, y, z]) => new THREE.Quaternion().setFromUnitVectors(UP, new THREE.Vector3(x, z, -y))),
  ]),
) as Partial<Record<Ball['type'], THREE.Quaternion[]>>;

interface Ball3DProps {
  ball: Ball;
  /** The board the ball belongs to (quick table or simulator). */
  store: BallsStore;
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
export function Ball3D({ ball, store, tableWidth, tableHeight, ballRadius, onDragChange }: Ball3DProps) {
  const drag = useRef<{ moved: boolean } | null>(null);
  const plane = useMemo(() => new THREE.Plane(new THREE.Vector3(0, 1, 0), -ballRadius), [ballRadius]);
  const hit = useMemo(() => new THREE.Vector3(), []);

  const group = useRef<THREE.Group>(null);
  const spin = useRef<THREE.Group>(null);
  const marks = useRef<THREE.Group>(null);

  const x = (ball.x - 0.5) * tableWidth;
  const z = (ball.y - 0.5) * tableHeight;

  // Shot replay: position and rotation come from the physics recording, frame by frame
  useFrame(() => {
    const g = group.current;
    const s = spin.current;
    if (!g || !s) return;
    const replay = useReplayStore.getState();
    const i = replay.record ? replay.record.balls.findIndex((b) => b.id === ball.id) : -1;
    if (!replay.record || i < 0 || replay.origin !== store.getState().balls || !replayStarted(replay)) {
      g.position.set(x, ballRadius, z);
      g.visible = true;
      s.quaternion.identity();
      // At rest only the cue ball shows its spots; the object balls look as usual
      if (marks.current) marks.current.visible = ball.type === 'white';
      return;
    }
    const f = replayFrame(replay.record, replay.t);
    const o = i * STRIDE;
    g.position.set((f[o] - 0.5) * tableWidth, ballRadius, (f[o + 1] - 0.5) * tableHeight);
    g.visible = f[o + 6] < 0.5;
    if (marks.current) marks.current.visible = true;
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
    store.getState().updateBall(ball.id, nx, ny);
  };

  const onPointerUp = (e: ThreeEvent<PointerEvent>) => {
    if (!drag.current) return;
    e.stopPropagation();
    (e.target as Element).releasePointerCapture(e.pointerId);
    if (drag.current.moved) store.getState().saveToHistory();
    drag.current = null;
    onDragChange(false);
  };

  const color = BALL_COLORS[ball.type] || '#ffffff';
  const markSet = ROLL_MARKS[ball.type];
  const { markColor, markOpacity } = useMemo(() => {
    const c = new THREE.Color();
    const m = markSet?.color.match(/rgba?\(([^)]+)\)/);
    if (!markSet) return { markColor: c, markOpacity: 1 };
    if (!m) return { markColor: c.set(markSet.color), markOpacity: 1 };
    const [r, g, b, a = '1'] = m[1].split(',').map((v) => v.trim());
    return { markColor: c.setRGB(+r / 255, +g / 255, +b / 255, THREE.SRGBColorSpace), markOpacity: +a };
  }, [markSet]);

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
        {/* Marks that turn with the ball, so rolling and sliding can be told apart during a replay */}
        {markSet && (
          <group ref={marks} visible={ball.type === 'white'}>
            {(MARK_TURNS[ball.type] ?? []).map((q, k) => (
              <mesh key={k} quaternion={q}>
                {/* A thin cap of a sphere just larger than the ball: a painted spot */}
                <sphereGeometry args={[ballRadius * 1.004, 20, 3, 0, Math.PI * 2, 0, markSet.size]} />
                <meshStandardMaterial color={markColor} transparent={markOpacity < 1} opacity={markOpacity} roughness={0.3} />
              </mesh>
            ))}
          </group>
        )}
      </group>
      {/* Larger invisible target: a ball is small under a finger */}
      <mesh visible={false}>
        <sphereGeometry args={[ballRadius * 2.4, 12, 12]} />
      </mesh>
    </group>
  );
}
