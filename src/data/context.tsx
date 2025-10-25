import React, { useCallback, useState } from "react";
import { BufferGeometry, Group } from "three";
import { SceneContext } from "./use-scene";

type SettingValue = number | string;

type EdgeMode = {
    mode: "edges";
    bendRadius: number;
    bloomIntensity?: number;
    updateSetting: (key: string, value: SettingValue | ((prev: SettingValue | undefined) => SettingValue)) => void;
}

export type BaseSceneContext = {
    object: Group | null;
    mode: "base" | "edges";
    geometry: BufferGeometry | null;
    setObject: (o: Group | null) => void;
    setGeometry: (g: BufferGeometry | null) => void;
    update: (o: Group | null, g: BufferGeometry | null) => void;
};

export type SceneContextType = (BaseSceneContext & EdgeMode);


export const SceneProvider: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
    const [object, setObjectState] = useState<Group | null>(null);
    const [geometry, setGeometryState] = useState<BufferGeometry | null>(null);

    // central settings store (currently only bendRadius, can hold colors or other numeric settings)
    const [settings, setSettings] = useState<Record<string, SettingValue>>({
        bendRadius: 0.1,
    });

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

    const updateSetting = useCallback((key: string, value: SettingValue | ((prev: SettingValue | undefined) => SettingValue)) => {
        console.log(`Request to update setting ${key} with`, value);
        setSettings(prev => {
            const prevVal = prev[key];
            const newVal = typeof value === "function" ? (value as (p: SettingValue | undefined) => SettingValue)(prevVal) : value;
            console.log(`Updating setting ${key} from`, prevVal, "to", newVal);
            return { ...prev, [key]: newVal };
        });
    }, []);

    return (
        <SceneContext.Provider value={{
            object,
            geometry,
            setObject,
            setGeometry,
            update,
            mode: "edges",
            bloomIntensity: Number(settings.bloomIntensity) || 1.0,
            bendRadius: Number(settings.bendRadius) || 0,
            updateSetting: updateSetting,
        }}>
            {children}
        </SceneContext.Provider>
    );
};