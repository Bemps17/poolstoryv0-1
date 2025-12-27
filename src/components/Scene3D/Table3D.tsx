import { RoundedBox } from '@react-three/drei';
import { useSettingsStore } from '../../stores/useSettingsStore';
import { THEMES } from '../../config/constants';

interface Table3DProps {
  width: number;
  height: number;
  railHeight: number;
}

export function Table3D({ width, height, railHeight }: Table3DProps) {
  const { theme, isTV } = useSettingsStore();
  const themeConfig = isTV ? THEMES.tv : THEMES[theme];
  
  const clothThickness = 0.02;
  const railWidth = width * 0.08;
  const frameThickness = railHeight * 0.5;
  
  return (
    <group>
      {/* Cloth surface */}
      <RoundedBox
        args={[width, clothThickness, height]}
        radius={0.02}
        smoothness={4}
        position={[0, -clothThickness / 2, 0]}
        receiveShadow
      >
        <meshStandardMaterial
          color={themeConfig.cloth}
          roughness={0.9}
          metalness={0}
        />
      </RoundedBox>
      
      {/* Rails - Top */}
      <RoundedBox
        args={[width + railWidth * 2, railHeight, railWidth]}
        radius={0.01}
        position={[0, railHeight / 2, -height / 2 - railWidth / 2]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial
          color={themeConfig.rail}
          roughness={0.3}
          metalness={0.6}
        />
      </RoundedBox>
      
      {/* Rails - Bottom */}
      <RoundedBox
        args={[width + railWidth * 2, railHeight, railWidth]}
        radius={0.01}
        position={[0, railHeight / 2, height / 2 + railWidth / 2]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial
          color={themeConfig.rail}
          roughness={0.3}
          metalness={0.6}
        />
      </RoundedBox>
      
      {/* Rails - Left */}
      <RoundedBox
        args={[railWidth, railHeight, height]}
        radius={0.01}
        position={[-width / 2 - railWidth / 2, railHeight / 2, 0]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial
          color={themeConfig.rail}
          roughness={0.3}
          metalness={0.6}
        />
      </RoundedBox>
      
      {/* Rails - Right */}
      <RoundedBox
        args={[railWidth, railHeight, height]}
        radius={0.01}
        position={[width / 2 + railWidth / 2, railHeight / 2, 0]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial
          color={themeConfig.rail}
          roughness={0.3}
          metalness={0.6}
        />
      </RoundedBox>
      
      {/* Outer frame */}
      <RoundedBox
        args={[width + railWidth * 2 + frameThickness * 2, frameThickness, height + railWidth * 2 + frameThickness * 2]}
        radius={0.02}
        position={[0, -frameThickness / 2, 0]}
        receiveShadow
      >
        <meshStandardMaterial
          color="#1e293b"
          roughness={0.7}
          metalness={0.2}
        />
      </RoundedBox>
      
      {/* Pockets - 6 corners and sides */}
      {[
        [-width / 2, -height / 2],
        [0, -height / 2],
        [width / 2, -height / 2],
        [-width / 2, height / 2],
        [0, height / 2],
        [width / 2, height / 2],
      ].map(([x, z], i) => (
        <mesh key={i} position={[x, 0, z]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[railWidth * 0.6, 32]} />
          <meshStandardMaterial color="#0f172a" roughness={1} />
        </mesh>
      ))}
    </group>
  );
}
