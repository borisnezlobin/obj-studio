import React, { useCallback, useState } from "react";
import { BufferGeometry, Group } from "three";
import { SceneContext } from "./use-scene";

type EdgeMode = {
    mode: "edges";
    bendRadius: number;
}

export type BaseSceneContext = {
    object: Group | null;
    geometry: BufferGeometry | null;
    setObject: (o: Group | null) => void;
    setGeometry: (g: BufferGeometry | null) => void;
    update: (o: Group | null, g: BufferGeometry | null) => void;
};

export type SceneContextType = (BaseSceneContext & EdgeMode) | BaseSceneContext;


export const SceneProvider: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
    const [object, setObjectState] = useState<Group | null>(null);
    const [geometry, setGeometryState] = useState<BufferGeometry | null>(null);

    const setObject = useCallback((o: Group | null) => {
        setObjectState(o);
    }, []);

    const setGeometry = useCallback((g: BufferGeometry | null) => {
        setGeometryState(g);
    }, []);

    const update = useCallback((o: Group | null, g: BufferGeometry | null) => {
        setObjectState(o);
        setGeometryState(g);
    }, []);

    return (
        <SceneContext.Provider value={{ object, geometry, setObject, setGeometry, update }}>
            {children}
        </SceneContext.Provider>
    );
};