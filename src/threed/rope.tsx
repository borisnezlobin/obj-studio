import { useEffect, useMemo } from 'react'
import { CatmullRomCurve3, TubeGeometry, Curve } from 'three'
import * as THREE from 'three'
import { useScene } from '../data/use-scene'

type Point = [number, number, number]
type PointsProp = Point[] | Point[][]

/**
 * BlendedCurve mixes piecewise-linear interpolation with a Catmull-Rom curve.
 * bend=0 => pure linear (sharp corners), bend=1 => pure Catmull-Rom (smooth).
 */
class BlendedCurve extends Curve<THREE.Vector3> {
    points: THREE.Vector3[]
    smooth: CatmullRomCurve3
    bend: number
    constructor(points: THREE.Vector3[], smooth: CatmullRomCurve3, bend: number) {
        super()
        this.points = points
        this.smooth = smooth
        this.bend = Math.max(0, Math.min(1, bend))
    }
    getPoint(t: number, optionalTarget?: THREE.Vector3) {
        const target = optionalTarget || new THREE.Vector3()

        const n = this.points.length
        if (n === 0) return target.set(0, 0, 0)
        if (n === 1) return target.copy(this.points[0])

        const totalSegments = n - 1
        let scaled = t * totalSegments
        let idx = Math.floor(scaled)
        if (idx >= totalSegments) {
            idx = totalSegments - 1
            scaled = totalSegments
        }
        const localT = scaled - idx
        const p0 = this.points[idx]
        const p1 = this.points[idx + 1]
        const linear = new THREE.Vector3().copy(p0).lerp(p1, localT)

        const smoothPoint = this.smooth.getPoint(t)

        if (this.bend <= 0) return target.copy(linear)
        if (this.bend >= 1) return target.copy(smoothPoint)

        return target.copy(linear).multiplyScalar(1 - this.bend).addScaledVector(smoothPoint, this.bend)
    }
}

function Rope(
    {
        points,
        radius = 0.05,
        tubularSegments = 200,
        bend = 0.5
    }: {
        points: PointsProp
        radius?: number
        tubularSegments?: number
        centered?: boolean
        /** 0 => instant angle transitions (sharp), 1 => fully smooth Catmull-Rom */
        bend?: number
    }
) {
    const { bloomIntensity } = useScene();
    // normalize to array of segments: Point[][]
    const segments = useMemo<Point[][]>(() => {
        if (!points) return []
        // Distinguish between Point[] (single segment) and Point[][] (multiple segments).
        const first = (points as unknown) as unknown
        if (Array.isArray(first) && (first as unknown[]).length > 0 && Array.isArray((first as unknown[])[0])) {
            // points is Point[][]
            return points as Point[][]
        }
        // otherwise treat as single segment Point[]
        return [points as Point[]]
    }, [points])

    // (BlendedCurve is defined at top-level so it's stable across renders)

    // create geometries for each segment in a single hook
    const geoms = useMemo<THREE.BufferGeometry[]>(() => {
        return segments.map(segment => {
            const pts = segment.map(p => new THREE.Vector3(p[0] + 6, p[1], p[2]))
            const smooth = new CatmullRomCurve3(pts)
            const curve = new BlendedCurve(pts, smooth, bend)
            return new TubeGeometry(curve, tubularSegments, radius, 8, false)
        })
    }, [segments, tubularSegments, radius, bend])

    // dispose geometries when they change / component unmounts
    useEffect(() => {
        return () => {
            geoms.forEach(g => {
                g.dispose()
            })
        }
    }, [geoms])

    return (
        <group>
            {geoms.map((geom, i) => (
                <mesh key={i} geometry={geom}>
                    <meshStandardMaterial
                        emissive={'#59BCF3'}
                        emissiveIntensity={bloomIntensity}
                        color={'#59BCF3'}
                        toneMapped={true}
                    />
                </mesh>
            ))}
        </group>
    )
}

export default Rope