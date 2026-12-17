
import { useState } from "react";

function App() {
  const API_URL = "https://student-management-backend-5wgy.onrender.com";

  // PAGE AND LOGIN STATES
  const [page, setPage] = useState("register");
  const [loggedIn, setLoggedIn] = useState(false);
  const [userName, setUserName] = useState("");

  // REGISTRATION AND LOGIN
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // STUDENT DETAILS
  const [students, setStudents] = useState([]);
  const [studentName, setStudentName] = useState("");
  const [studentEmail, setStudentEmail] = useState("");
  const [editId, setEditId] = useState(null);

  // MESSAGES
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // CLEAR STUDENT FORM
  function clearStudentForm() {
    setStudentName("");
    setStudentEmail("");
    setEditId(null);
  }

  // USER REGISTRATION
  async function registerUser(e) {
    e.preventDefault();
    setMessage("");
    setError("");

    try {
      const response = await fetch(`${API_URL}/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          name,
          email,
          password
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Registration failed");
      }

      setMessage("Registration successful! Please login.");
      setName("");
      setEmail("");
      setPassword("");
      setPage("login");
    } catch (err) {
      setError(err.message);
    }
  }

  // USER LOGIN
  async function loginUser(e) {
    e.preventDefault();
    setMessage("");
    setError("");

    try {
      const response = await fetch(`${API_URL}/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          email,
          password
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Login failed");
      }

      setUserName(data.name);
      setLoggedIn(true);
      setEmail("");
      setPassword("");
      setMessage("Login successful!");

      await getStudents();
    } catch (err) {
      setError(err.message);
    }
  }

  // GET ALL STUDENTS
  async function getStudents() {
    try {
      setError("");
      setLoading(true);

      const response = await fetch(`${API_URL}/students`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to fetch students");
      }

      setStudents(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  // ADD OR UPDATE STUDENT
  async function saveStudent(e) {
    e.preventDefault();

    setError("");
    setMessage("");

    const isEditing = editId !== null;

    try {
      const url = isEditing
        ? `${API_URL}/students/${editId}`
        : `${API_URL}/students`;

      const response = await fetch(url, {
        method: isEditing ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          name: studentName.trim(),
          email: studentEmail.trim()
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to save student");
      }

      // CLEAR FORM AFTER SUCCESS
      clearStudentForm();

      // SHOW SUCCESS MESSAGE
      setMessage(
        isEditing
          ? "Student updated successfully!"
          : "Student added successfully!"
      );

      // REFRESH STUDENT LIST
      await getStudents();

    } catch (err) {
      setError(err.message);
    }
  }

  // EDIT STUDENT
  function editStudent(student) {
    setEditId(student.id);
    setStudentName(student.name);
    setStudentEmail(student.email);

    setMessage("");
    setError("");

    // Scroll to the form
    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  }

  // CANCEL EDIT
  function cancelEdit() {
    clearStudentForm();
    setMessage("Edit cancelled.");
    setError("");
  }

  // DELETE STUDENT
  async function deleteStudent(id) {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this student?"
    );

    if (!confirmDelete) return;

    setError("");
    setMessage("");

    try {
      const response = await fetch(`${API_URL}/students/${id}`, {
        method: "DELETE"
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to delete student");
      }

      if (Number(editId) === Number(id)) {
        clearStudentForm();
      }

      setMessage("Student deleted successfully!");

      await getStudents();

    } catch (err) {
      setError(err.message);
    }
  }

  // LOGOUT
  function logout() {
    setLoggedIn(false);
    setPage("login");
    setUserName("");
    setStudents([]);
    clearStudentForm();
    setMessage("You have logged out.");
    setError("");
  }

  // REGISTRATION PAGE
  if (!loggedIn && page === "register") {
    return (
      <div style={styles.container}>
        <h1>Student Management System</h1>
        <h2>User Registration</h2>

        {message && <p style={styles.success}>{message}</p>}
        {error && <p style={styles.error}>{error}</p>}

        <form onSubmit={registerUser}>
          <input
            style={styles.input}
            type="text"
            placeholder="Enter your name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />

          <input
            style={styles.input}
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <input
            style={styles.input}
            type="password"
            placeholder="Enter password (minimum 8 characters)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            minLength={8}
            required
          />

          <button style={styles.button} type="submit">
            Register
          </button>
        </form>

        <p>Already have an account?</p>

        <button
          style={styles.secondaryButton}
          onClick={() => {
            setPage("login");
            setMessage("");
            setError("");
          }}
        >
          Go to Login
        </button>
      </div>
    );
  }

  // LOGIN PAGE
  if (!loggedIn && page === "login") {
    return (
      <div style={styles.container}>
        <h1>Student Management System</h1>
        <h2>User Login</h2>

        {message && <p style={styles.success}>{message}</p>}
        {error && <p style={styles.error}>{error}</p>}

        <form onSubmit={loginUser}>
          <input
            style={styles.input}
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <input
            style={styles.input}
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <button style={styles.button} type="submit">
            Login
          </button>
        </form>

        <p>Don't have an account?</p>

        <button
          style={styles.secondaryButton}
          onClick={() => {
            setPage("register");
            setMessage("");
            setError("");
          }}
        >
          Create New Account
        </button>
      </div>
    );
  }

  // STUDENT DASHBOARD
  return (
    <div style={styles.dashboard}>
      <h1>Student Management System</h1>

      <h2>Welcome, {userName}!</h2>

      <button style={styles.logoutButton} onClick={logout}>
        Logout
      </button>

      <hr />

      {/* ADD OR EDIT STUDENT FORM */}
      <h2>
        {editId !== null ? "Edit Student" : "Add New Student"}
      </h2>

      {message && <p style={styles.success}>{message}</p>}
      {error && <p style={styles.error}>{error}</p>}

      <form onSubmit={saveStudent} style={styles.form}>
        <label style={styles.label}>Student Name</label>

        <input
          style={styles.input}
          type="text"
          placeholder="Enter student name"
          value={studentName}
          onChange={(e) => setStudentName(e.target.value)}
          required
        />

        <label style={styles.label}>Student Email</label>

        <input
          style={styles.input}
          type="email"
          placeholder="Enter student email"
          value={studentEmail}
          onChange={(e) => setStudentEmail(e.target.value)}
          required
        />

        <button style={styles.button} type="submit">
          {editId !== null ? "Update Student" : "Add Student"}
        </button>

        {editId !== null && (
          <button
            style={styles.secondaryButton}
            type="button"
            onClick={cancelEdit}
          >
            Cancel
          </button>
        )}
      </form>

      <hr />

      {/* STUDENT LIST */}
      <h2>Student Details</h2>

      <button style={styles.button} onClick={getStudents}>
        Get Students
      </button>

      {loading && <p>Loading students...</p>}

      {!loading && students.length === 0 && (
        <p>No students found.</p>
      )}

      {students.map((student) => (
        <div key={student.id} style={styles.studentCard}>
          <h3>{student.name}</h3>

          <p>ID: {student.id}</p>

          <p>Email: {student.email}</p>

          <button
            style={styles.editButton}
            onClick={() => editStudent(student)}
          >
            Edit
          </button>

          <button
            style={styles.deleteButton}
            onClick={() => deleteStudent(student.id)}
          >
            Delete
          </button>
        </div>
      ))}
    </div>
  );
}

// CSS STYLES
const styles = {
  container: {
    maxWidth: "400px",
    margin: "50px auto",
    padding: "25px",
    border: "1px solid gray",
    borderRadius: "10px",
    fontFamily: "Arial",
    textAlign: "center"
  },

  dashboard: {
    maxWidth: "800px",
    margin: "30px auto",
    padding: "20px",
    fontFamily: "Arial"
  },

  form: {
    marginTop: "15px",
    marginBottom: "20px"
  },

  label: {
    display: "block",
    fontWeight: "bold",
    marginTop: "12px"
  },

  input: {
    display: "block",
    width: "95%",
    boxSizing: "border-box",
    padding: "12px",
    margin: "12px 0",
    border: "1px solid gray",
    borderRadius: "5px"
  },

  button: {
    padding: "10px 20px",
    margin: "8px 5px",
    cursor: "pointer"
  },

  secondaryButton: {
    padding: "10px 20px",
    margin: "8px",
    cursor: "pointer"
  },

  logoutButton: {
    padding: "10px 20px",
    backgroundColor: "#555",
    color: "white",
    cursor: "pointer"
  },

  studentCard: {
    border: "1px solid gray",
    padding: "15px",
    margin: "12px 0",
    borderRadius: "8px"
  },

  editButton: {
    padding: "8px 15px",
    marginRight: "10px",
    cursor: "pointer"
  },

  deleteButton: {
    padding: "8px 15px",
    cursor: "pointer"
  },

  success: {
    color: "green",
    fontWeight: "bold"
  },

  error: {
    color: "red",
    fontWeight: "bold"
  }
};

export default App;

