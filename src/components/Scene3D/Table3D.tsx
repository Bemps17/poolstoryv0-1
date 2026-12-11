import { RoundedBox } from '@react-three/drei';
import { useSettingsStore } from '../../stores/useSettingsStore';
import { THEMES } from '../../config/constants';

interface Table3DProps {
  /** Playing surface along the length (scene X). */
  width: number;
  /** Playing surface across (scene Z). */
  height: number;
  railHeight: number;
  /** Pocket radii, scene units. */
  pocketCorner: number;
  pocketSide: number;
}

/** Cloth, cushions, rails and pockets. The cloth's top is at y = 0. */
export function Table3D({ width, height, railHeight, pocketCorner, pocketSide }: Table3DProps) {
  const { theme, isTV } = useSettingsStore();
  const themeConfig = isTV ? THEMES.tv : THEMES[theme];

  const clothThickness = 0.3;
  const cushion = railHeight * 1.1; // cushion depth
  const rail = width * 0.065; // wooden rail width
  const outerW = width + (cushion + rail) * 2;
  const outerH = height + (cushion + rail) * 2;

  const clothMat = <meshStandardMaterial color={themeConfig.cloth} roughness={0.95} metalness={0} />;
  const railMat = <meshStandardMaterial color={themeConfig.rail} roughness={0.45} metalness={0.15} />;

  const pockets: [number, number, number][] = [
    [-width / 2, -height / 2, pocketCorner],
    [0, -height / 2 - pocketSide * 0.35, pocketSide],
    [width / 2, -height / 2, pocketCorner],
    [-width / 2, height / 2, pocketCorner],
    [0, height / 2 + pocketSide * 0.35, pocketSide],
    [width / 2, height / 2, pocketCorner],
  ];

  return (
    <group>
      {/* Cloth (also under the cushions) */}
      <mesh position={[0, -clothThickness / 2, 0]} receiveShadow>
        <boxGeometry args={[width + cushion * 2, clothThickness, height + cushion * 2]} />
        {clothMat}
      </mesh>

      {/* Cushions: felt-covered, along each side */}
      {[
        { pos: [0, railHeight / 2, -height / 2 - cushion / 2], size: [width, railHeight, cushion] },
        { pos: [0, railHeight / 2, height / 2 + cushion / 2], size: [width, railHeight, cushion] },
        { pos: [-width / 2 - cushion / 2, railHeight / 2, 0], size: [cushion, railHeight, height] },
        { pos: [width / 2 + cushion / 2, railHeight / 2, 0], size: [cushion, railHeight, height] },
      ].map(({ pos, size }, i) => (
        <mesh key={i} position={pos as [number, number, number]} castShadow receiveShadow>
          <boxGeometry args={size as [number, number, number]} />
          <meshStandardMaterial color={themeConfig.cloth} roughness={0.9} />
        </mesh>
      ))}

      {/* Rails */}
      {[
        { pos: [0, railHeight * 0.6, -outerH / 2 + rail / 2], size: [outerW, railHeight * 1.2, rail] },
        { pos: [0, railHeight * 0.6, outerH / 2 - rail / 2], size: [outerW, railHeight * 1.2, rail] },
        { pos: [-outerW / 2 + rail / 2, railHeight * 0.6, 0], size: [rail, railHeight * 1.2, outerH - rail * 2] },
        { pos: [outerW / 2 - rail / 2, railHeight * 0.6, 0], size: [rail, railHeight * 1.2, outerH - rail * 2] },
      ].map(({ pos, size }, i) => (
        <RoundedBox
          key={i}
          args={size as [number, number, number]}
          radius={0.05}
          smoothness={3}
          position={pos as [number, number, number]}
          castShadow
          receiveShadow
        >
          {railMat}
        </RoundedBox>
      ))}

      {/* Body under the table */}
      <mesh position={[0, -clothThickness - 1.2, 0]}>
        <boxGeometry args={[outerW * 0.96, 2.4, outerH * 0.96]} />
        <meshStandardMaterial color="#0d1012" roughness={0.8} />
      </mesh>

      {/* Pockets: black discs drawn above cloth and cushions */}
      {pockets.map(([x, z, r], i) => (
        <mesh key={i} position={[x, railHeight + 0.01, z]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[r, 40]} />
          <meshBasicMaterial color="#030303" />
        </mesh>
      ))}

      {/* Baulk line and D (the baulk end is table x = 0, scene X = -width / 2) */}
      <mesh position={[-width / 2 + width * 0.2, 0.004, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.03, height]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.35} />
      </mesh>
      <mesh position={[-width / 2 + width * 0.2, 0.004, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[height * 0.16, height * 0.16 + 0.03, 48, 1, Math.PI / 2, Math.PI]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.35} />
      </mesh>
    </group>
  );
}
