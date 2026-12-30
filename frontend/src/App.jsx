import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { LocationProvider } from "./context/LocationContext";
import ErrorBoundary from "./components/ErrorBoundary";
import Navbar from "./components/Navbar";
import AuthModal from "./components/AuthModal";
import ExploreMapPage from "./pages/ExploreMapPage";
import MyVaultPage from "./pages/MyVaultPage";

export default function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <AuthProvider>
          <LocationProvider>
            <div className="min-h-screen bg-forest-50 text-forest-950">
              <Navbar />
              <Routes>
                <Route path="/" element={<ExploreMapPage />} />
                <Route path="/vault" element={<MyVaultPage />} />
              </Routes>
              <AuthModal />
            </div>
          </LocationProvider>
        </AuthProvider>
      </BrowserRouter>
    </ErrorBoundary>
  );
}
