import { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Environment, ContactShadows } from '@react-three/drei';
import { Table3D } from './Table3D';
import { Ball3D } from './Ball3D';
import { useBallsStore } from '../../stores/useBallsStore';
import { useSettingsStore } from '../../stores/useSettingsStore';
import { DISCIPLINES } from '../../config/constants';

export function Scene3D() {
  const { balls } = useBallsStore();
  const { discipline, isTV } = useSettingsStore();
  const disc = DISCIPLINES[discipline];
  
  // Scale factor to convert mm to scene units (1 unit = ~100mm)
  const scale = 0.01;
  const tableWidth = disc.tableWidth * scale;
  const tableHeight = disc.tableHeight * scale;
  const ballRadius = (disc.ballDiameter / 2) * scale;
  const railHeight = disc.railHeight * scale;
  
  return (
    <div className="w-full h-full">
      <Canvas
        shadows
        camera={{ position: [0, tableWidth * 0.8, tableWidth * 0.6], fov: 45 }}
        gl={{ antialias: true, alpha: true }}
      >
        <Suspense fallback={null}>
          {/* Lighting */}
          <ambientLight intensity={0.4} />
          <spotLight
            position={[0, tableWidth, 0]}
            angle={0.5}
            penumbra={0.5}
            intensity={1.5}
            castShadow
            shadow-mapSize={[2048, 2048]}
          />
          <pointLight position={[-tableWidth, tableWidth * 0.5, -tableHeight]} intensity={0.3} />
          <pointLight position={[tableWidth, tableWidth * 0.5, tableHeight]} intensity={0.3} />
          
          {/* Environment for reflections */}
          <Environment preset={isTV ? 'night' : 'studio'} />
          
          {/* Table */}
          <Table3D
            width={tableWidth}
            height={tableHeight}
            railHeight={railHeight}
          />
          
          {/* Balls */}
          {balls.map((ball) => (
            <Ball3D
              key={ball.id}
              ball={ball}
              tableWidth={tableWidth}
              tableHeight={tableHeight}
              ballRadius={ballRadius}
            />
          ))}
          
          {/* Contact shadows for realism */}
          <ContactShadows
            position={[0, -0.01, 0]}
            opacity={0.5}
            scale={tableWidth * 2}
            blur={2}
            far={tableWidth}
          />
          
          {/* Camera controls */}
          <OrbitControls
            enablePan={false}
            minPolarAngle={Math.PI / 6}
            maxPolarAngle={Math.PI / 2.2}
            minDistance={tableWidth * 0.5}
            maxDistance={tableWidth * 2}
          />
        </Suspense>
      </Canvas>
    </div>
  );
}
