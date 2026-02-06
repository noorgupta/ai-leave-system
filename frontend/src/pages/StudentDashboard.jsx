import { useState, useEffect } from "react";
import API from "../services/api";
import "./StudentDashboard.css";

function StudentDashboard() {
  const token = localStorage.getItem("token");

  const [formData, setFormData] = useState({
    subjects: "",
    topics: "",
    reason: "",
    fromDate: "",
    toDate: "",
  });

  const [leaves, setLeaves] = useState([]);

  const handleLogout = () => {
    localStorage.clear();
    window.location.href = "/login";
  };

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const fetchMyLeaves = async () => {
    const res = await API.get("/leaves/my", {
      headers: { Authorization: `Bearer ${token}` },
    });
    setLeaves(res.data);
  };

  useEffect(() => {
    fetchMyLeaves();
  }, []);

  const applyLeave = async (e) => {
    e.preventDefault();

    try {
      const payload = {
        subjects: formData.subjects,
        topics: formData.topics,
        reason: formData.reason,
        fromDate: formData.fromDate,
        toDate: formData.toDate,
      };

      const res = await API.post("/leaves/apply", payload);
      const leaveId = res.data.leave._id;

      await API.post(`/tests/generate/${leaveId}`);

      localStorage.setItem("leaveId", leaveId);
      window.location.href = "/test";
    } catch (error) {
      console.error(error.response?.data || error.message);
      alert(error.response?.data?.message || "Failed to apply leave");
    }
  };

  return (
    <div className="student-dashboard">
      {/* Header */}
      <header className="dashboard-header">
        <h2>Student Dashboard</h2>
        <button className="logout-btn" onClick={handleLogout}>
          Logout
        </button>
      </header>

      {/* Main */}
      <main className="dashboard-main">
        {/* Apply Leave */}
        <section className="card">
          <h3>Apply Leave</h3>

          <form className="leave-form" onSubmit={applyLeave}>
            <input
              name="subjects"
              placeholder="Subject"
              onChange={handleChange}
              required
            />

            <input
              name="topics"
              placeholder="Topic"
              onChange={handleChange}
              required
            />

            <input
              name="reason"
              placeholder="Reason"
              onChange={handleChange}
              required
            />

            <div className="date-row">
              <input
                type="date"
                name="fromDate"
                onChange={handleChange}
                required
              />
              <input
                type="date"
                name="toDate"
                onChange={handleChange}
                required
              />
            </div>

            <button type="submit" className="primary-btn">
              Apply & Take Test
            </button>
          </form>
        </section>

        {/* My Leaves */}
        <section className="card">
          <h3>My Leaves</h3>

          <div className="leaves-list">
            {leaves.length === 0 && (
              <p className="empty-text">No leave requests yet.</p>
            )}

            {leaves.map((leave) => (
              <div key={leave._id} className="leave-item">
                <p>
                  <strong>Subject:</strong> {leave.subjects}
                </p>
                <span className={`status ${leave.status}`}>
                  {leave.status}
                </span>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}

export default StudentDashboard;
