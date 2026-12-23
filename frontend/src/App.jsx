
import { useEffect, useState } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useNavigate,
} from "react-router-dom";

import Home from "./pages/Home";
import Presentation from "./pages/Presentation";
import Companion from "./pages/Companion";
import Login from "./pages/Login";
import { API_URL, TOKEN_KEY } from "./services/api";

function AppContent() {
  const [user, setUser] = useState(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const verifySession = async () => {
      const token = localStorage.getItem(TOKEN_KEY);

      if (!token) {
        setCheckingAuth(false);
        return;
      }

      try {
        const response = await fetch(`${API_URL}/auth/me`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          throw new Error("Session expired");
        }

        const data = await response.json();
        setUser(data.user);
      } catch {
        localStorage.removeItem(TOKEN_KEY);
        setUser(null);
      } finally {
        setCheckingAuth(false);
      }
    };

    verifySession();

    const handleAuthExpired = () => {
      localStorage.removeItem(TOKEN_KEY);
      setUser(null);
      navigate("/", { replace: true });
    };

    window.addEventListener("auth-expired", handleAuthExpired);

    return () => {
      window.removeEventListener("auth-expired", handleAuthExpired);
    };
  }, [navigate]);

  const handleLogin = (loggedInUser) => {
    setUser(loggedInUser);
    navigate("/companion", { replace: true });
  };

  const handleLogout = () => {
    localStorage.removeItem(TOKEN_KEY);
    setUser(null);
    navigate("/", { replace: true });
  };

  if (checkingAuth) {
    return <div>Checking your session...</div>;
  }

  return (
    <Routes>
      {/* Public welcome page */}
      <Route path="/" element={<Home />} />

      {/* Public presentation page */}
      <Route
        path="/presentation"
        element={<Presentation />}
      />

      {/* Companion requires login */}
      <Route
        path="/companion"
        element={
          user ? (
            <Companion
              onLogout={handleLogout}
              user={user}
            />
          ) : (
            <Login onLogin={handleLogin} />
          )
        }
      />

      {/* Login route */}
      <Route
        path="/login"
        element={
          user ? (
            <Navigate to="/companion" replace />
          ) : (
            <Login onLogin={handleLogin} />
          )
        }
      />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}

export default App;
