import { useScene } from "./data/use-scene"
import ImportToolbar from "./import-toolbar";
import Viewer from "./viewer"
import Rope from './threed/rope'
import CenteredObject from "./threed/centered-object";

function App() {
    const { object, geometry } = useScene();

    console.log(geometry);

    return (
        <main>
            <ImportToolbar />
            <div style={{ position: 'fixed', top: 10, left: 0, color: 'white', zIndex: -1, backgroundColor: 'rgba(0,0,0,0.5)', borderRadius: '5px', width: "100%", height: "100%" }}>
                <Viewer
                    object={object}
                >
                    <CenteredObject>
                        <Rope
                            points={[
                                [-2, 0, -2],
                                [-1, 1, -1],
                                [0, 0, 0],
                                [1, 1, 1],
                                [2, 0, 2],
                            ]}
                            radius={0.05}
                        />
                    </CenteredObject>
                </Viewer>
            </div>
        </main>
    )
}

export default App
