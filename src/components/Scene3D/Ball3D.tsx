import { useRef } from 'react';
import { Sphere } from '@react-three/drei';
import * as THREE from 'three';
import type { Ball } from '../../types';

const BALL_COLORS: Record<string, string> = {
  white: '#f5f5f5',
  yellow: '#ffd700',
  blue: '#1e40af',
  red: '#dc2626',
  purple: '#7c3aed',
  orange: '#ea580c',
  green: '#16a34a',
  brown: '#92400e',
  black: '#1a1a1a',
  pink: '#ec4899',
};

interface Ball3DProps {
  ball: Ball;
  tableWidth: number;
  tableHeight: number;
  ballRadius: number;
}

export function Ball3D({ ball, tableWidth, tableHeight, ballRadius }: Ball3DProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  
  // Convert normalized position (0-1) to 3D coordinates
  const x = (ball.x - 0.5) * tableWidth;
  const z = (ball.y - 0.5) * tableHeight;
  const y = ballRadius; // Ball sits on table surface
  
  const color = BALL_COLORS[ball.type] || '#ffffff';
  
  return (
    <Sphere
      ref={meshRef}
      args={[ballRadius, 32, 32]}
      position={[x, y, z]}
      castShadow
      receiveShadow
    >
      <meshStandardMaterial
        color={color}
        roughness={0.15}
        metalness={0.1}
        envMapIntensity={0.8}
      />
    </Sphere>
  );
}
