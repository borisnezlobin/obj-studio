import * as THREE from 'three'
import { Canvas } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'

export default function Viewer({ object }: { object: THREE.Group | null }) {

  return (
    <>
      <Canvas camera={{ position: [0, 2, 5] }}>
        {/* Lighting */}
        <ambientLight intensity={0.8} />
        <directionalLight color={0xff0000} position={[10, 10, 10]} />
        <directionalLight color={0xffffff} position={[-10, 10, -10]} />

        {/* Grid Floor */}
        {/* <gridHelper args={[20, 40, '#e1e1e1ff', '#555555']} position={[0, 0, 0]} /> */}
        <FadingGridFloor />

        {/* Slightly reflective plane under the grid */}
        <mesh rotation-x={-Math.PI / 2} position={[0, -0.01, 0]}>
          <planeGeometry args={[20, 20]} />
          <meshStandardMaterial
            color="#111"
            metalness={0.3}
            roughness={0.8}
            opacity={0.6}
            transparent
          />
        </mesh>

        {object && <primitive object={object} />}

        <OrbitControls enableDamping dampingFactor={0.05} />
      </Canvas>
    </>
  )
}


function FadingGridFloor() {
    const gridSize = 400; // total size of plane
    const squares = 400; // number of squares across the plane

    const shader = {
        uniforms: {
            uColor1: { value: new THREE.Color('#aaa') },
            uColor2: { value: new THREE.Color('#333333') },
            uFadeDistance: { value: 40 }, // fade relative to grid size
            uLineThickness: { value: 0.005 },
            uGridScale: { value: squares }, // controls number of squares
            uGridSize: { value: gridSize }
        },
        vertexShader: `
            varying vec2 vUv;
            void main() {
                vUv = uv;
                gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            }
        `,
        fragmentShader: `
            varying vec2 vUv;
            uniform vec3 uColor1;
            uniform vec3 uColor2;
            uniform float uFadeDistance;
            uniform float uLineThickness;
            uniform float uGridScale;
            uniform float uGridSize;

            void main() {
                // Map UVs to world-space coordinates (centered at 0)
                vec2 grid = (vUv - 0.5) * uGridSize;

                // Scale how many grid squares we have
                vec2 scaled = grid / (uGridSize / uGridScale);

                // Compute grid lines
                float lineX = abs(fract(scaled.x) - 0.5);
                float lineZ = abs(fract(scaled.y) - 0.5);
                float gridLine = step(0.5 - uLineThickness, lineX) + step(0.5 - uLineThickness, lineZ);

                // Fade out with distance from center
                float dist = length(grid);
                float fade = smoothstep(uFadeDistance, 0.0, dist);

                // Combine fade and grid color
                vec3 color = mix(uColor2, uColor1, gridLine * fade);
                gl_FragColor = vec4(color, fade);
            }
        `
    }

    return (
        <mesh rotation-x={-Math.PI / 2}>
            <planeGeometry args={[gridSize, gridSize, 1, 1]} />
            <shaderMaterial args={[shader]} transparent />
        </mesh>
    )
}
