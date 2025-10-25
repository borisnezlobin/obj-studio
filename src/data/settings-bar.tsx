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
            <div className="flex items-center bg-black/50 w-full p-4 backdrop-blur-lg rounded-md">
                <h2 className="text-sm font-bold">
                    SETTINGS
                </h2>

                {ctx.mode === "edges" && (
                    <div className="mt-4">
                        <label className="block text-xs mb-1" htmlFor="bendRadius">Bend Radius: {bendRadius.toFixed(2)}</label>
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

                                console.log(ctx.updateSetting);
                            }}
                            className="w-full"
                        />
                    </div>
                )}
            </div>
        </div>
    )
}