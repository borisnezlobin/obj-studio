import { useMemo } from 'react'
import { CatmullRomCurve3, TubeGeometry } from 'three'
import * as THREE from 'three'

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
                emissiveIntensity={10}
                color={'#59BCF3'}
                toneMapped={true}
            />
        </mesh>
    );
}

export default Rope;