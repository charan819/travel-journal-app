import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Create from "./pages/Create";
import View from "./pages/View";
import Edit from "./pages/Edit";
import MapPage from "./pages/MapPage";
import Profile from "./pages/Profile";
import Timeline from "./pages/Timeline";
import Book from "./pages/Book";
import { useContext } from "react";
import { AuthContext } from "./authContext";

// Defined outside App so that pages are not remounted when auth state changes.
const ProtectedRoute = ({ children }) => {
  const { user } = useContext(AuthContext);
  return user ? children : <Navigate to="/login" />;
};

const RedirectIfLoggedIn = ({ children }) => {
  const { user } = useContext(AuthContext);
  return user ? <Navigate to="/" /> : children;
};

function App() {
  return (
    <BrowserRouter basename={process.env.PUBLIC_URL || "/"}>
      <Routes>
        <Route
          path="/"
          element={<ProtectedRoute><Home /></ProtectedRoute>}
        />
        <Route
          path="/login"
          element={<RedirectIfLoggedIn><Login /></RedirectIfLoggedIn>}
        />
        <Route
          path="/register"
          element={<RedirectIfLoggedIn><Register /></RedirectIfLoggedIn>}
        />
        <Route
          path="/create"
          element={<ProtectedRoute><Create /></ProtectedRoute>}
        />
        <Route
          path="/view/:id"
          element={<ProtectedRoute><View /></ProtectedRoute>}
        />
        <Route
          path="/edit/:id"
          element={<ProtectedRoute><Edit /></ProtectedRoute>}
        />
        <Route
          path="/map"
          element={<ProtectedRoute><MapPage /></ProtectedRoute>}
        />
        <Route
          path="/profile"
          element={<ProtectedRoute><Profile /></ProtectedRoute>}
        />
        <Route
          path="/timeline"
          element={<ProtectedRoute><Timeline /></ProtectedRoute>}
        />
        <Route
          path="/book"
          element={<ProtectedRoute><Book /></ProtectedRoute>}
        />
        <Route
          path="*"
          element={<div style={{ padding: "2rem", textAlign: "center" }}>404 - Page Not Found</div>}
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
