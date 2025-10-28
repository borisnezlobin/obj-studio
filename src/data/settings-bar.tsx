import React, { useEffect, useState } from "react";
import { useScene } from "./use-scene"

export const SettingsBar = () => {
    const ctx = useScene();
    const [bendRadius, setBendRadius] = useState<number>(ctx?.bendRadius ?? 0);

    useEffect(() => {
        setBendRadius(ctx?.bendRadius ?? 0);
    }, [ctx?.bendRadius]);

    if (!ctx) return null;

    return (
        <div className="fixed left-4 top-0 h-full w-64 flex justify-center items-center z-10">
            <div className="flex flex-col items-stretch bg-black/50 w-full p-4 backdrop-blur-lg rounded-md space-y-3">
                <h2 className="text-sm font-bold">
                    SETTINGS
                </h2>

                {ctx.mode === "edges" && (
                    <div className="mt-1">
                        <label className="block text-xs mb-2 text-gray-200" htmlFor="bendRadius">Bend Radius</label>
                        <div className="flex items-center gap-3">
                            <input
                                id="bendRadius"
                                type="range"
                                min="0"
                                max="1"
                                step="0.01"
                                value={bendRadius}
                                onChange={(e) => {
                                    const v = parseFloat(e.target.value);
                                    setBendRadius(v);
                                    ctx.updateSetting("bendRadius", v);
                                }}
                                className="w-full range-slider"
                            />
                            <div className="w-12 text-right text-xs text-gray-200">{bendRadius.toFixed(2)}</div>
                        </div>
                    </div>
                )}
                {ctx.mode === "edges" && (
                    <div className="mt-1">
                        <label className="block text-xs mb-2 text-gray-200" htmlFor="bloomIntensity">Bloom Intensity</label>
                        <div className="flex items-center gap-3">
                            <input
                                id="bloomIntensity"
                                type="range"
                                min="0"
                                max="256"
                                step="1"
                                value={ctx.bloomIntensity}
                                onChange={(e) => {
                                    const v = parseFloat(e.target.value);
                                    // setBloomIntensity(v);
                                    ctx.updateSetting("bloomIntensity", v);
                                }}
                                className="w-full range-slider"
                            />
                            <div className="w-12 text-right text-xs text-gray-200">{ctx.bloomIntensity?.toFixed(2)}</div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}