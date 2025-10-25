import React, { useEffect, useState } from 'react';
import * as THREE from 'three';
// @ts-expect-error doesn't exist lmao
import { OBJLoader } from 'three/examples/jsm/loaders/OBJLoader';
import { useScene } from './data/use-scene';

type GeometryData = {
  vertices: Float32Array;
  normals: Float32Array;
  indices?: Uint16Array | Uint32Array;
};

export default function ImportToolbar() {
    const { setObject } = useScene();
    const [geometryData, setGeometryData] = useState<GeometryData[]>([]);
    console.log('Geometry Data:', geometryData);

    useEffect(() => {
        const cubeGeom = new THREE.BoxGeometry(1, 1, 1);
        const cubeMat = new THREE.MeshStandardMaterial({ color: 0xE5DCD5 });
        const cubeMesh = new THREE.Mesh(cubeGeom, cubeMat);

        const group = new THREE.Group();
        group.add(cubeMesh);


        setGeometryData([
            {
                vertices: cubeGeom.attributes.position.array as Float32Array,
                normals: cubeGeom.attributes.normal.array as Float32Array,
                indices: cubeGeom.index?.array as Uint16Array | Uint32Array | undefined,
            },
        ]);

        setObject(group);
    }, [setObject]);

    const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        const text = await file.text();
        const loader = new OBJLoader();
        const obj = loader.parse(text);

        const geometries: GeometryData[] = [];
        // reset transforms
        obj.position.set(0,0,0);
        obj.rotation.set(0,0,0);
        obj.scale.set(1,1,1);

        // compute bounding box
        const box = new THREE.Box3().setFromObject(obj);
        const center = box.getCenter(new THREE.Vector3());
        const size = box.getSize(new THREE.Vector3());

        // center object
        obj.position.sub(center);

        // scale uniformly
        const maxDim = Math.max(size.x, size.y, size.z);
        if (maxDim > 0) obj.scale.multiplyScalar(2 / maxDim);
        obj.traverse((child: THREE.Object3D) => {
        if ((child as THREE.Mesh).isMesh) {
            const mesh = child as THREE.Mesh;
            if (!mesh.material) {
                mesh.material = new THREE.MeshBasicMaterial({ color: 0xaaaaaa });
            }
            (child as THREE.Mesh).frustumCulled = false;
            const geom = mesh.geometry as THREE.BufferGeometry;
            // subtract center and scale geometry
            const position = geom.attributes.position;
            // for (let i = 0; i < position.count; i++) {
            //   position.setX(i, (position.getX(i) - center.x) * obj.scale.x);
            //   position.setY(i, (position.getY(i) - center.y) * obj.scale.y);
            //   position.setZ(i, (position.getZ(i) - center.z) * obj.scale.z);
            // }
            // position.needsUpdate = true;

            geometries.push({
            vertices: position.array as Float32Array,
            normals: geom.attributes.normal?.array as Float32Array,
            indices: geom.index?.array as Uint16Array | Uint32Array | undefined,
            });
        }
        });

        setGeometryData(geometries);
        setObject(obj);
    };

    return (
        <div className="w-full fixed top-4 left-2.5 z-10 text-white bg-black/50 backdrop-blur-lg p-2.5 rounded-md flex justify-center items-center gap-2.5 py-1.5">
            <input type="file" accept=".obj" onChange={handleFileChange} />
            <p className='text-sm'>
                Using <strong className='font-bold text-xs'>EDGES</strong> mode
            </p>
        </div>
    );
}