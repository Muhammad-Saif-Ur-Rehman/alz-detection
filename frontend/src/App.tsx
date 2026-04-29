import { Routes, Route } from "react-router-dom";
import DiseaseDetection from "./routes/DiseaseDetection";

function App() {
  return (
    <Routes>
      <Route path="/" element={<DiseaseDetection />} />
      <Route path="/detect" element={<DiseaseDetection />} />
    </Routes>
  );
}

export default App;
