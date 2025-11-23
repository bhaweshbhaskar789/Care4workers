import React from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import Signup from "./pages/Signup";
import Login from "./pages/Login";
import WorkerPortal from "./pages/worker/WorkerPortal";
import DoctorPortal from "./pages/doctor/DoctorPortal";
import NGOPortal from "./pages/ngo/NGOPortal";

function App() {
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");

  return (
    <Router>
      <Routes>
        <Route path="/signup" element={<Signup />} />
        <Route path="/login" element={<Login />} />
        <Route
          path="/"
          element={
            token
              ? role === "worker"
                ? <Navigate to="/worker" />
                : role === "doctor"
                ? <Navigate to="/doctor" />
                : <Navigate to="/ngo" />
              : <Navigate to="/login" />
          }
        />

        <Route
          path="/worker/*"
          element={
            token && role === "worker" ? (
              <WorkerPortal />
            ) : (
              <Navigate to="/login" />
            )
          }
        />
        <Route
          path="/doctor/*"
          element={
            token && role === "doctor" ? (
              <DoctorPortal />
            ) : (
              <Navigate to="/login" />
            )
          }
        />
        <Route
          path="/ngo/*"
          element={
            token && role === "ngo" ? <NGOPortal /> : <Navigate to="/login" />
          }
        />

        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Router>
  );
}

export default App;
