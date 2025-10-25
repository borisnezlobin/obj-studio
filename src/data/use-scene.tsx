import { createContext, useContext } from "react";
import type { SceneContextType } from "./context";
import * as THREE from "three";

const noop = () => {};

// default cube
const cubeGeom = new THREE.BoxGeometry(1, 1, 1);
const cubeMat = new THREE.MeshStandardMaterial({ color: 0xE5DCD5 });
const cubeMesh = new THREE.Mesh(cubeGeom, cubeMat);

const group = new THREE.Group();
group.add(cubeMesh);

export const SceneContext = createContext<SceneContextType>({
    object: group,
    geometry: cubeMesh.geometry,
    setObject: noop,
    setGeometry: noop,
    update: noop,
    mode: "edges",
    bendRadius: 0.1,
    bloomIntensity: 1.0,
    updateSetting: noop,
});

export const useScene = (): SceneContextType => {
    return useContext(SceneContext);
};