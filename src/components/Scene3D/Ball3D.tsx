import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { ThreeEvent } from '@react-three/fiber';
import type { Ball } from '../../types';
import { useBallsStore } from '../../stores/useBallsStore';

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

  const x = (ball.x - 0.5) * tableWidth;
  const z = (ball.y - 0.5) * tableHeight;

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
      position={[x, ballRadius, z]}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
    >
      <mesh castShadow>
        <sphereGeometry args={[ballRadius, 48, 48]} />
        <meshPhysicalMaterial color={color} roughness={0.12} metalness={0} clearcoat={1} clearcoatRoughness={0.05} />
      </mesh>
      {/* Larger invisible target: a ball is small under a finger */}
      <mesh visible={false}>
        <sphereGeometry args={[ballRadius * 2.4, 12, 12]} />
      </mesh>
    </group>
  );
}
