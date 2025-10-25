import { useEffect, useRef } from 'react';
import * as THREE from 'three';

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

export default CenteredObject;