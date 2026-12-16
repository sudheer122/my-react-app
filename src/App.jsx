
import { useState } from "react";

function App() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function getStudents() {
    try {
      setLoading(true);
      setError("");

      const response = await fetch("http://127.0.0.1:5000/students");

      if (!response.ok) {
        throw new Error("Failed to fetch students");
      }

      const data = await response.json();

      setStudents(data);
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <h1>Student Management System</h1>

      <button onClick={getStudents}>
        Get Students
      </button>

      {loading && <p>Loading students...</p>}

      {error && <p>{error}</p>}

      {students.map((student) => (
        <div key={student.id}>
          <h3>{student.name}</h3>
          <p>Email: {student.email}</p>
        </div>
      ))}
    </div>
  );
}

export default App;
