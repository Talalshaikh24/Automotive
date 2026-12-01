
import { useEffect, useMemo, useState } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import {
  ContactShadows,
  Environment,
  Lightformer,
  OrbitControls,
} from "@react-three/drei";
import * as THREE from "three";
import { toCreasedNormals } from "three/examples/jsm/utils/BufferGeometryUtils.js";

const PAINT = {
  color: "#C7C9CC",
  metalness: 0.85,
  roughness: 0.22,
  clearcoat: 1,
  clearcoatRoughness: 0.1,
  envMapIntensity: 1.5,
};

const GLASS = {
  color: "#030405",
  metalness: 0.35,
  roughness: 0.18,
  clearcoat: 0.8,
};

const WHEEL_X = 1.35;
const WHEEL_Y = 0.4;
const WHEEL_Z = 0.8;
const ARCH_R = 0.46;
const BOTTOM = 0.22;
const ARCH_ANGLE = Math.asin((WHEEL_Y - BOTTOM) / ARCH_R);

function useBodyGeometry() {
  return useMemo(() => {
    const shape = new THREE.Shape();

    shape.moveTo(-2.2, BOTTOM);
    shape.lineTo(-2.25, 0.55);
    shape.bezierCurveTo(-2.25, 0.8, -2.1, 0.92, -1.7, 0.96);
    shape.lineTo(0.9, 0.98);
    shape.bezierCurveTo(1.6, 0.98, 2.1, 0.88, 2.3, 0.6);
    shape.bezierCurveTo(2.34, 0.45, 2.32, 0.3, 2.25, BOTTOM);

    shape.lineTo(
      WHEEL_X + ARCH_R * Math.cos(ARCH_ANGLE),
      BOTTOM
    );

    shape.absarc(
      WHEEL_X,
      WHEEL_Y,
      ARCH_R,
      -ARCH_ANGLE,
      Math.PI + ARCH_ANGLE,
      false
    );

    shape.lineTo(
      -WHEEL_X + ARCH_R * Math.cos(ARCH_ANGLE),
      BOTTOM
    );

    shape.absarc(
      -WHEEL_X,
      WHEEL_Y,
      ARCH_R,
      -ARCH_ANGLE,
      Math.PI + ARCH_ANGLE,
      false
    );

    shape.closePath();

    const body = new THREE.ExtrudeGeometry(shape, {
      depth: 1.7,
      bevelEnabled: true,
      bevelThickness: 0.12,
      bevelSize: 0.1,
      bevelOffset: -0.1,
      bevelSegments: 10,
      curveSegments: 48,
    });

    body.translate(0, 0, -0.85);

    const cabinShape = new THREE.Shape();

    cabinShape.moveTo(-1.55, 0.94);
    cabinShape.bezierCurveTo(-1.35, 1.1, -1.0, 1.4, -0.55, 1.42);
    cabinShape.lineTo(0.15, 1.42);
    cabinShape.bezierCurveTo(0.55, 1.4, 0.85, 1.15, 1.1, 0.94);
    cabinShape.closePath();

    const cabin = new THREE.ExtrudeGeometry(cabinShape, {
      depth: 1.45,
      bevelEnabled: true,
      bevelThickness: 0.07,
      bevelSize: 0.05,
      bevelOffset: -0.05,
      bevelSegments: 6,
      curveSegments: 32,
    });

    cabin.translate(0, 0, -0.725);

    return {
      body: toCreasedNormals(body, Math.PI / 5),
      cabin: toCreasedNormals(cabin, Math.PI / 5),
    };
  }, []);
}

function Wheel({ x, z }) {
  return (
    <group position={[x, WHEEL_Y, z]}>
      <group rotation={[Math.PI / 2, 0, 0]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.4, 0.4, 0.28, 48]} />
          <meshStandardMaterial color="#080909" roughness={0.85} />
        </mesh>

        <mesh>
          <cylinderGeometry args={[0.285, 0.285, 0.286, 48]} />
          <meshStandardMaterial
            color="#85898E"
            metalness={0.95}
            roughness={0.2}
          />
        </mesh>

        <mesh>
          <cylinderGeometry args={[0.26, 0.26, 0.29, 48]} />
          <meshStandardMaterial
            color="#181A1D"
            metalness={0.85}
            roughness={0.25}
          />
        </mesh>

        {[-0.147, 0.147].map((y) =>
          [0, 1, 2, 3, 4, 5].map((i) => (
            <mesh
              key={`${y}-${i}`}
              position={[0, y, 0]}
              rotation={[0, (i * Math.PI) / 3, 0]}
            >
              <boxGeometry args={[0.54, 0.015, 0.05]} />
              <meshStandardMaterial
                color="#BFC3C8"
                metalness={0.95}
                roughness={0.18}
              />
            </mesh>
          ))
        )}

        <mesh>
          <cylinderGeometry args={[0.05, 0.05, 0.31, 24]} />
          <meshStandardMaterial color="#DC143C" />
        </mesh>
      </group>
    </group>
  );
}

function Car() {
  const { body, cabin } = useBodyGeometry();

  return (
    <group>
      <mesh geometry={body} castShadow receiveShadow>
        <meshPhysicalMaterial {...PAINT} />
      </mesh>

      <mesh geometry={cabin} castShadow>
        <meshPhysicalMaterial {...GLASS} />
      </mesh>

      <mesh position={[-0.2, 1.43, 0]}>
        <boxGeometry args={[0.8, 0.06, 1.38]} />
        <meshPhysicalMaterial {...PAINT} />
      </mesh>

      <mesh position={[0, 0.2, 0]}>
        <boxGeometry args={[4.3, 0.1, 1.5]} />
        <meshStandardMaterial color="#050505" roughness={0.9} />
      </mesh>

      {[WHEEL_X, -WHEEL_X].map((x) => (
        <mesh key={x} position={[x, 0.52, 0]}>
          <boxGeometry args={[0.9, 0.64, 1.5]} />
          <meshStandardMaterial color="#050505" roughness={0.9} />
        </mesh>
      ))}

      {/* Front splitter and grille */}
      <mesh position={[2.22, 0.23, 0]}>
        <boxGeometry args={[0.2, 0.03, 1.55]} />
        <meshStandardMaterial color="#070707" metalness={0.4} />
      </mesh>

      <mesh position={[2.31, 0.46, 0]}>
        <boxGeometry args={[0.06, 0.12, 1.0]} />
        <meshStandardMaterial color="#040404" metalness={0.6} />
      </mesh>

      {/* Headlights */}
      {[0.62, -0.62].map((z) => (
        <mesh key={z} position={[2.265, 0.64, z]}>
          <boxGeometry args={[0.03, 0.05, 0.34]} />
          <meshStandardMaterial
            color="#ffffff"
            emissive="#ffffff"
            emissiveIntensity={1.4}
          />
        </mesh>
      ))}

      {/* Rear light */}
      <mesh position={[-2.21, 0.74, 0]}>
        <boxGeometry args={[0.04, 0.045, 1.5]} />
        <meshStandardMaterial
          color="#ff3030"
          emissive="#ff1717"
          emissiveIntensity={1.5}
        />
      </mesh>

      {/* Mirrors */}
      {[0.98, -0.98].map((z) => (
        <mesh key={z} position={[0.62, 1.0, z]}>
          <boxGeometry args={[0.18, 0.09, 0.12]} />
          <meshPhysicalMaterial {...PAINT} />
        </mesh>
      ))}

      {/* Wheels */}
      {[1, -1].flatMap((sx) =>
        [1, -1].map((sz) => (
          <Wheel
            key={`${sx}-${sz}`}
            x={sx * WHEEL_X}
            z={sz * WHEEL_Z}
          />
        ))
      )}
    </group>
  );
}

function Studio() {
  return (
    <>
      <Environment resolution={256} frames={1}>
        <Lightformer
          form="rect"
          intensity={3}
          position={[0, 7, 0]}
          scale={[12, 6, 1]}
        />

        <Lightformer
          form="rect"
          intensity={2}
          position={[-7, 2.5, 3]}
          scale={[8, 2, 1]}
        />

        <Lightformer
          form="rect"
          intensity={2}
          position={[7, 2.5, -3]}
          scale={[8, 2, 1]}
        />

        <Lightformer
          form="rect"
          intensity={1.5}
          color="#DC143C"
          position={[0, 1.5, -8]}
          scale={[10, 1.5, 1]}
        />
      </Environment>

      <ambientLight intensity={0.55} />

      <spotLight
        position={[2, 6, 4]}
        angle={0.55}
        penumbra={1}
        intensity={28}
        color="#ffffff"
      />

      <pointLight
        position={[-3, 2, -3]}
        color="#DC143C"
        intensity={3}
      />

      <pointLight
        position={[3, 1.5, 3]}
        color="#ffffff"
        intensity={5}
      />

      <ContactShadows
        position={[0, 0.01, 0]}
        opacity={0.28}
        blur={3}
        scale={6}
        far={2.5}
        color="#000000"
      />
    </>
  );
}

function Rig() {
  const { camera, size } = useThree();

  useEffect(() => {
    const aspect = size.width / size.height;

    if (aspect < 0.8) {
      camera.position.set(7.8, 3.1, 9.5);
    } else if (aspect < 1.3) {
      camera.position.set(7.2, 2.6, 8.5);
    } else {
      camera.position.set(7, 2.5, 7.5);
    }

    camera.lookAt(0, 0.55, 0);
    camera.updateProjectionMatrix();
  }, [camera, size]);

  return null;
}

export default function CarScene() {
  const [ready, setReady] = useState(false);

  return (
    <div className={`car-canvas bmw-hero${ready ? " is-ready" : ""}`}>
      <Canvas
        dpr={[1, 1.5]}
        camera={{
          fov: 30,
          position: [7, 2.5, 7.5],
          near: 0.1,
          far: 100,
        }}
        gl={{
          antialias: true,
          alpha: true,
        }}
        onCreated={({ scene, gl }) => {
          scene.background = null;
          gl.setClearColor("#000000", 0);
          setReady(true);
        }}
      >
        <Rig />
        <Studio />

        <group position={[0, -0.02, 0]} scale={0.82}>
          <Car />
        </group>

        <OrbitControls
          makeDefault
          target={[0, 0.55, 0]}
          enableZoom={false}
          enablePan={false}
          enableDamping
          dampingFactor={0.06}
          autoRotate
          autoRotateSpeed={0.35}
          minPolarAngle={Math.PI / 3.2}
          maxPolarAngle={Math.PI / 2.05}
        />
      </Canvas>
    </div>
  );
}
