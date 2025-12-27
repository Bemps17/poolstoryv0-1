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
  
  // Rayon des poches (légèrement plus petit que la largeur du rail)
  const pocketRadius = railWidth * 0.35; 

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
          color="#2a2a2a"
          roughness={0.7}
          metalness={0.2}
        />
      </RoundedBox>
      
      {/* Pockets - 6 corners and sides */}
      {[
        [-width / 2, -height / 2], // Top Left
        [0, -height / 2],          // Top Middle
        [width / 2, -height / 2],  // Top Right
        [-width / 2, height / 2],  // Bottom Left
        [0, height / 2],           // Bottom Middle
        [width / 2, height / 2],   // Bottom Right
      ].map(([x, z], i) => (
        <mesh 
          key={i} 
          // Position en Y ajustée pour être au niveau des rails
          position={[x, railHeight / 2, z]} 
        >
          {/* Cylindre pour la 3D au lieu d'un cercle plat */}
          <cylinderGeometry args={[pocketRadius, pocketRadius, railHeight * 1.02, 32]} />
          <meshStandardMaterial 
            color="#050505" 
            roughness={1} 
            metalness={0} 
          />
        </mesh>
      ))}
    </group>
  );
}
