import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";

import Login from "./pages/Login";
import Register from "./pages/Register";
import StudentDashboard from "./pages/StudentDashboard";
import MentorDashboard from "./pages/MentorDashboard";
import StudentTest from "./pages/StudentTest";

function App() {
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");

  return (
    <Router>
      <Routes>

        {/* Public routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Protected routes */}
        {token && role === "student" && (
          <>
            <Route path="/student" element={<StudentDashboard />} />
            <Route path="/test" element={<StudentTest />} />
          </>
        )}

        {token && role === "mentor" && (
          <>
            <Route path="/mentor" element={<MentorDashboard />} />
          </>
        )}

        {/* Default redirect */}
        <Route
          path="*"
          element={
            token
              ? role === "student"
                ? <Navigate to="/student" />
                : <Navigate to="/mentor" />
              : <Navigate to="/login" />
          }
        />

      </Routes>
    </Router>
  );
}

export default App;
