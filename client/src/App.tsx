import { Route, Routes } from "react-router";
import { AuthPage } from "./pages/AuthPage.tsx";
import { DiscoveryPage } from "./pages/DiscoveryPage.tsx";

function App() {
  return (
    <Routes>
      <Route path="/" element={<DiscoveryPage />} />
      <Route path="/login" element={<AuthPage mode="login" />} />
      <Route path="/signup" element={<AuthPage mode="signup" />} />
    </Routes>
  );
}

export default App;