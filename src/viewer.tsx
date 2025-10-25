import * as THREE from 'three'
import { Canvas } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import { useEffect, useRef } from 'react'
import { EffectComposer, Bloom } from '@react-three/postprocessing'
import Rope from './threed/rope'
import CenteredObject from './threed/centered-object'
import FadingGridFloor from './threed/studio-floor'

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
                    radius={0.05}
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