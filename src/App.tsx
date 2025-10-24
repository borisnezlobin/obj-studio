import { useScene } from "./data/use-scene"
import ImportToolbar from "./import-toolbar";
import Viewer from "./viewer"

function App() {
  const { object } = useScene();

  return (
    <main>
      <ImportToolbar />
      <div style={{ position: 'fixed', top: 10, left: 10, color: 'white', zIndex: -1, backgroundColor: 'rgba(0,0,0,0.5)', padding: '5px', borderRadius: '5px', width: "100%", height: "100%" }}>
          <Viewer object={object} />
      </div>
    </main>
  )
}

export default App
