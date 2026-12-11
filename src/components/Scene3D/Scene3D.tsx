import { Suspense, useEffect, useState } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { OrbitControls, Environment, Lightformer, ContactShadows } from '@react-three/drei';
import { Table3D } from './Table3D';
import { Ball3D } from './Ball3D';
import { useTableStore } from '../../stores/tableContext';
import { useSettingsStore } from '../../stores/useSettingsStore';
import { DISCIPLINES } from '../../config/constants';

/** Scene units: 1 unit = 100 mm. */
const SCALE = 0.01;
/** Camera tilt from vertical, in radians. */
const TILT = 0.38;

/**
 * Frames the whole table: in portrait the table's length runs down the screen,
 * seen from the foot end (same orientation as the 2D view); in landscape, from the side.
 */
function CameraRig({ length, width, onFit }: { length: number; width: number; onFit: (distance: number) => void }) {
  const { camera, size } = useThree();
  const portrait = size.height > size.width;

  useEffect(() => {
    const aspect = size.width / size.height;
    const tanHalf = Math.tan(((45 / 2) * Math.PI) / 180);
    const along = (length * 1.2) / 2; // table + rails, half
    const across = (width * 1.35) / 2;
    const [vertical, horizontal] = portrait ? [along, across] : [across, along];
    const distance = Math.max(vertical / tanHalf, horizontal / (tanHalf * aspect)) * 1.28;

    const dir = portrait ? [Math.sin(TILT), Math.cos(TILT), 0] : [0, Math.cos(TILT), Math.sin(TILT)];
    camera.position.set(dir[0] * distance, dir[1] * distance, dir[2] * distance);
    camera.lookAt(0, 0, 0);
    onFit(distance);
  }, [camera, onFit, length, width, portrait, size.width, size.height]);

  return null;
}

export function Scene3D() {
  // Read outside the <Canvas>: the 3D tree gets the board as a prop
  const store = useTableStore();
  const balls = store((s) => s.balls);
  const { discipline, isTV } = useSettingsStore();
  const disc = DISCIPLINES[discipline];
  const [dragging, setDragging] = useState(false);
  const [fitDistance, setFitDistance] = useState(25);

  const tableWidth = disc.tableWidth * SCALE; // along the length (table x)
  const tableHeight = disc.tableHeight * SCALE; // across (table y)
  const ballRadius = (disc.ballDiameter / 2) * SCALE;
  const cueRadius = (disc.cueBallDiameter / 2) * SCALE;
  const railHeight = disc.railHeight * SCALE;

  return (
    <div className="h-full w-full touch-none">
      <Canvas shadows dpr={[1, 2]} camera={{ position: [0, 20, 10], fov: 45 }} gl={{ antialias: true, alpha: true }}>
        <Suspense fallback={null}>
          <CameraRig length={tableWidth} width={tableHeight} onFit={setFitDistance} />

          {/* Lighting: a lamp above the table, no downloaded environment (works offline) */}
          <ambientLight intensity={0.25} />
          <spotLight
            position={[0, tableWidth * 0.9, 0]}
            angle={0.75}
            penumbra={0.6}
            intensity={isTV ? 140 : 220}
            decay={2}
            castShadow
            shadow-mapSize={[2048, 2048]}
            shadow-bias={-0.0004}
          />
          <directionalLight position={[tableWidth, tableWidth, tableHeight]} intensity={0.5} />
          <Environment resolution={128}>
            <Lightformer form="rect" intensity={3} position={[0, 6, 0]} rotation-x={Math.PI / 2} scale={[14, 4, 1]} />
            <Lightformer form="rect" intensity={1.2} position={[-10, 3, 0]} rotation-y={Math.PI / 2} scale={[10, 3, 1]} />
            <Lightformer form="rect" intensity={1.2} position={[10, 3, 0]} rotation-y={-Math.PI / 2} scale={[10, 3, 1]} />
            <Lightformer form="ring" intensity={0.8} position={[0, 4, 8]} scale={3} />
          </Environment>

          <Table3D
            width={tableWidth}
            height={tableHeight}
            railHeight={railHeight}
            pocketCorner={(disc.pocketCorner / 2) * SCALE}
            pocketSide={(disc.pocketSide / 2) * SCALE}
          />

          {balls.map((ball) => (
            <Ball3D
              key={ball.id}
              ball={ball}
              store={store}
              tableWidth={tableWidth}
              tableHeight={tableHeight}
              ballRadius={ball.type === 'white' ? cueRadius : ballRadius}
              onDragChange={(active) => {
                setDragging(active);
              }}
            />
          ))}

          <ContactShadows position={[0, 0.002, 0]} opacity={0.55} scale={tableWidth * 1.3} blur={2.2} far={1} />

          <OrbitControls
            makeDefault
            enabled={!dragging}
            enablePan={false}
            target={[0, 0, 0]}
            minDistance={fitDistance * 0.35}
            maxDistance={fitDistance * 1.6}
            minPolarAngle={0}
            maxPolarAngle={Math.PI / 2.25}
          />
        </Suspense>
      </Canvas>
    </div>
  );
}
