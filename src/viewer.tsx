import * as THREE from 'three'
import { Canvas } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import { EffectComposer, Bloom } from '@react-three/postprocessing'
import CenteredObject from './threed/centered-object'
import FadingGridFloor from './threed/studio-floor'

export default function Viewer({ object, children }: { object?: THREE.Group | null, children?: React.ReactNode }) {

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

                {object && <CenteredObject object={object!} />}
                {children}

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