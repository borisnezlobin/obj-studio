import { useEffect, useRef } from 'react';
import type { ReactNode } from 'react';
import * as THREE from 'three';

type Props = {
    object?: THREE.Group;
    children?: ReactNode;
    desiredSize?: number;
};

function CenteredObject({ object, children, desiredSize }: Props) {
    const outerRef = useRef<THREE.Group>(null);
    const innerRef = useRef<THREE.Group>(null);

    useEffect(() => {
        if (object && innerRef.current) {
            innerRef.current.clear();
            const obj = object.clone(true);
            innerRef.current.add(obj);
        }

        // delay measurement slightly to allow react-three-fiber to mount child meshes (0ms?? idk man)
        const id = setTimeout(() => {
            const inner = innerRef.current;
            if (!inner) return;

            // bounding box
            const box = new THREE.Box3().setFromObject(inner);
            const size = new THREE.Vector3();
            const center = new THREE.Vector3();
            box.getSize(size);
            box.getCenter(center);

            const maxDim = Math.max(size.x, size.y, size.z);
            if (maxDim === 0) {
                // empty
                return;
            }

            const desired =
                typeof desiredSize === 'number'
                    ? desiredSize
                    : Math.min(Math.max(4, maxDim / 10), 10);

            const scale = desired / maxDim;
            inner.scale.setScalar(scale);

            // get box again to make the calcs easier
            const box2 = new THREE.Box3().setFromObject(inner);
            box2.getSize(size);
            box2.getCenter(center);

            inner.position.x -= center.x;
            inner.position.z -= center.z;
            inner.position.y -= box2.min.y; // puts the object above the floor
        }, 0);

        return () => clearTimeout(id);
    }, [object, children, desiredSize]);

    return (
        <group ref={outerRef}>
            <group ref={innerRef}>{children}</group>
        </group>
    );
}

export default CenteredObject;