import { useScene } from "./data/use-scene"
import ImportToolbar from "./import-toolbar";
import Viewer from "./viewer"
import Rope from './threed/rope'
import CenteredObject from "./threed/centered-object";
import { useEffect, useState } from "react";
import { SettingsBar } from "./data/settings-bar";


function App() {
    const { bendRadius, geometry } = useScene();
    const [points, setPoints] = useState<[number, number, number][][]>([[
        [-2, 0, -2],
        [-1, 1, -1],
        [0, 0, 0],
        [1, 1, 1],
        [2, 0, 2],
    ]]);

    console.log("app", geometry);

    useEffect(() => {
        if (!geometry) return;
        const posAttr = geometry?.attributes.position;
        if (!posAttr) return;
        console.log("positions", posAttr);
        const numItems = posAttr.count;
        // const newPoints: [number, number, number][] = [];
        const segments: [number, number, number][][] = [];

        for (let i = 0; i < geometry.index.count / 3; i++) {
            const a = geometry.index.getX(i * 3);
            const b = geometry.index.getX(i * 3 + 1);
            const c = geometry.index.getX(i * 3 + 2);

            const pA: [number, number, number] = [
                posAttr.getX(a),
                posAttr.getY(a),
                posAttr.getZ(a),
            ];
            const pB: [number, number, number] = [
                posAttr.getX(b),
                posAttr.getY(b),
                posAttr.getZ(b),
            ];
            const pC: [number, number, number] = [
                posAttr.getX(c),
                posAttr.getY(c),
                posAttr.getZ(c),
            ];

            segments.push([pA, pB, pC, pA]);
        }
        setPoints(segments);
    }, [geometry]);

    return (
        <main>
            <ImportToolbar />
            <SettingsBar />
            <div style={{ position: 'fixed', top: 10, left: 0, color: 'white', zIndex: -1, backgroundColor: 'rgba(0,0,0,0.5)', borderRadius: '5px', width: "100%", height: "100%" }}>
                <Viewer
                    // object={object}
                >
                    <CenteredObject>
                        <Rope
                            points={points}
                            radius={0.005}
                            bend={bendRadius}
                        />
                    </CenteredObject>
                </Viewer>
            </div>
        </main>
    )
}

export default App
