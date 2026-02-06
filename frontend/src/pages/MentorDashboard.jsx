import { useEffect, useState } from "react";
import API from "../services/api";
import "./MentorDashboard.css";

function MentorDashboard() {
  const [leaves, setLeaves] = useState([]);
  const token = localStorage.getItem("token");

  useEffect(() => {
    fetchLeaves();
  }, []);

  const fetchLeaves = async () => {
    try {
      const res = await API.get("/leaves/all", {
        headers: { Authorization: `Bearer ${token}` }
      });
      setLeaves(res.data);
    } catch (err) {
      console.error("Fetch leaves error:", err);
    }
  };

  const updateStatus = async (id, action) => {
    try {
      await API.put(
        `/leaves/${id}/action`,
        { action },
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );
      fetchLeaves();
    } catch (err) {
      alert("Action failed");
      console.error(err.response?.data || err.message);
    }
  };

  const logout = () => {
    localStorage.clear();
    window.location.href = "/login";
  };

  return (
    <div className="mentor-container">
      {/* Header */}
      <header className="mentor-header">
        <h2>Mentor Dashboard</h2>
        <button className="logout-btn" onClick={logout}>
          Logout
        </button>
      </header>

      {/* Content */}
      <div className="mentor-content">
        {leaves.length === 0 ? (
          <p className="empty-text">No leave requests found.</p>
        ) : (
          leaves.map((leave) => (
            <div className="leave-card" key={leave._id}>
              {/* Top Row */}
              <div className="leave-top">
                <div>
                  <h3>{leave.student?.name || "Unknown Student"}</h3>
                  <p className="email">
                    {leave.student?.email || "N/A"}
                  </p>
                </div>

                <span className={`status-badge ${leave.status}`}>
                  {leave.status.toUpperCase()}
                </span>
              </div>

              {/* Leave Info */}
              <div className="leave-info">
                <p><strong>Subject:</strong> {leave.subject}</p>
                <p><strong>Topic:</strong> {leave.topic}</p>
                <p><strong>Reason:</strong> {leave.reason}</p>
              </div>

              {/* Test Section */}
              {leave.test ? (
                <div className="test-box">
                  <h4>Test Results</h4>
                  <p><strong>Score:</strong> {leave.test.finalScore}</p>
                  <p>
                    <strong>Recommendation:</strong>{" "}
                    <span className={`badge ${leave.test.recommendation}`}>
                      {leave.test.recommendation.toUpperCase()}
                    </span>
                  </p>
                </div>
              ) : (
                <p className="no-test">Test not attempted yet</p>
              )}

              {/* Actions */}
              <div className="action-buttons">
                <button
                  className="approve-btn"
                  disabled={leave.status !== "pending"}
                  onClick={() => updateStatus(leave._id, "approve")}
                >
                  Approve
                </button>

                <button
                  className="reject-btn"
                  disabled={leave.status !== "pending"}
                  onClick={() => updateStatus(leave._id, "reject")}
                >
                  Reject
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default MentorDashboard;
