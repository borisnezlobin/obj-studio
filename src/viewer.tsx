import * as THREE from 'three'
import { Canvas } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import { useEffect, useRef } from 'react'
import { EffectComposer, Bloom } from '@react-three/postprocessing'
import { useMemo } from 'react'
import { CatmullRomCurve3, TubeGeometry } from 'three'

function Rope({ points, radius = 0.05, tubularSegments = 200 }: { points: [number, number, number][], radius?: number, tubularSegments?: number }) {
    const curve = useMemo(() => {
        return new CatmullRomCurve3(points.map(p => new THREE.Vector3(p[0] + 4, p[1], p[2])));
    }, [points]);

    const geom = useMemo(() => {
        return new TubeGeometry(curve, tubularSegments, radius, 8, false);
    }, [curve, tubularSegments, radius]);

    console.log("Rope geometry:", geom);

    return (
        <mesh geometry={geom}>
            <meshStandardMaterial
                emissive={'#59BCF3'}
                emissiveIntensity={64}
                color={'#59BCF3'}
                toneMapped={true}
            />
        </mesh>
    );
}

export default function Viewer({ object }: { object: THREE.Group | null }) {

    const centeredRef = useRef<THREE.Group>(null)

    // Center and lift object so it sits on the ground
    useEffect(() => {
        if (object && centeredRef.current) {
        const box = new THREE.Box3().setFromObject(object)
        const size = new THREE.Vector3()
        const center = new THREE.Vector3()
        box.getSize(size)
        box.getCenter(center)

        // Move the object so its center is at the origin horizontally,
        // and its bottom just above the ground plane (Y = 0)
        object.position.x -= center.x
        object.position.z -= center.z
        object.position.y -= box.min.y

        // Optionally: scale very large/small models to fit scene
        const maxDim = Math.max(size.x, size.y, size.z)
        const desiredSize = 4 // roughly fits the camera view
        const scale = desiredSize / maxDim
        object.scale.setScalar(scale)

        // Recalculate bounding box if scaled
        const newBox = new THREE.Box3().setFromObject(object)
        const newCenter = new THREE.Vector3()
            newBox.getCenter(newCenter)
            object.position.sub(newCenter)
            object.position.y -= newBox.min.y
        }
    }, [object])

    return (
        <>
            <Canvas
                camera={{ position: [0, 2, 5] }}
                gl={{
                    toneMapping: THREE.AgXToneMapping,
                    toneMappingExposure: 0.5,
                }}
            >
                {/* lights */}
                <ambientLight intensity={0.8} />
                <directionalLight color={0xff0000} position={[10, 10, 10]} />
                <directionalLight color={0xffffff} position={[-10, 10, -10]} />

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

                <CenteredObject object={object!} />

                <Rope
                    points={[
                        [-2, 0, -2],
                        [-1, 1, -1],
                        [0, 0, 0],
                        [1, 1, 1],
                        [2, 0, 2],
                    ]}
                    radius={0.2}
                />

                <EffectComposer>
                    <Bloom
                    luminanceThreshold={10 / 255} // 10 nits → normalized
                    luminanceSmoothing={0.1}
                    intensity={0.5} // bloom.strength
                    />
                </EffectComposer>

                <OrbitControls enableDamping dampingFactor={0.05} />
            </Canvas>
        </>
    )
}

function CenteredObject({ object }: { object: THREE.Group }) {
    const ref = useRef<THREE.Group>(null);

    useEffect(() => {
        if (object && ref.current) {
            const obj = object.clone(true);

            let box = new THREE.Box3().setFromObject(obj);
            const size = new THREE.Vector3();
            const center = new THREE.Vector3();

            box.getSize(size);
            box.getCenter(center);

            const maxDim = Math.max(size.x, size.y, size.z);
            const desiredSize = Math.min(Math.max(4, maxDim / 10), 10);
            const scale = desiredSize / maxDim;
            obj.scale.setScalar(scale);
            console.log("scaling by", scale, "to fit size", desiredSize, "from", maxDim, "original size", size);


            box = new THREE.Box3().setFromObject(obj);
            obj.position.x -= center.x;
            obj.position.z -= center.z;
            obj.position.y -= box.min.y;

            console.log("position", obj.position, "size", size, "center", center, "scale", scale);

            ref.current.clear();
            ref.current.add(obj);
        }
    }, [object]);

    return <group ref={ref} />;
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
