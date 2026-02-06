import { useEffect, useState } from "react";
import API from "../services/api";
import "./Test.css";

function StudentTest() {
  const token = localStorage.getItem("token");
  const leaveId = localStorage.getItem("leaveId");

  const [test, setTest] = useState(null);
  const [mcqAnswers, setMcqAnswers] = useState([]);
  const [codingAnswers, setCodingAnswers] = useState([]);

  // Fetch test
  const fetchTest = async () => {
    const res = await API.get(`/tests/${leaveId}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    setTest(res.data);
  };

  useEffect(() => {
    fetchTest();
  }, []);

  const handleMcqChange = (index, value) => {
    const updated = [...mcqAnswers];
    updated[index] = { studentAnswer: value };
    setMcqAnswers(updated);
  };

  const handleCodingChange = (index, value) => {
    const updated = [...codingAnswers];
    updated[index] = { studentCode: value };
    setCodingAnswers(updated);
  };

  const submitTest = async () => {
    await API.post(
      `/tests/submit/${leaveId}`,
      {
        mcqs: mcqAnswers,
        coding: codingAnswers
      },
      {
        headers: { Authorization: `Bearer ${token}` }
      }
    );

    alert("Test submitted successfully");
    window.location.href = "/";
  };

  if (!test) return <h2 className="loading">Loading questions...</h2>;

  return (
    <div className="test-page">
      <h2 className="test-title">Student Test</h2>

      {/* MCQ SECTION */}
      <section className="test-section">
        <h3>MCQ Section</h3>

        {test.mcqs.map((q, index) => (
          <div key={index} className="question-card">
            <p className="question-text">{q.question}</p>

            <div className="options">
              {q.options.map((opt, i) => (
                <label key={i} className="option">
                  <input
                    type="radio"
                    name={`mcq-${index}`}
                    value={opt}
                    onChange={() => handleMcqChange(index, opt)}
                  />
                  {opt}
                </label>
              ))}
            </div>
          </div>
        ))}
      </section>

      {/* CODING SECTION */}
      <section className="test-section">
        <h3>Coding Section</h3>

        {test.coding.map((q, index) => (
          <div key={index} className="code-card">
            <p className="question-text">{q.question}</p>

            <textarea
              placeholder="Write your solution here..."
              onChange={(e) => handleCodingChange(index, e.target.value)}
            />
          </div>
        ))}
      </section>

      <button className="submit-btn" onClick={submitTest}>
        Submit Test
      </button>
    </div>
  );
}

export default StudentTest;
