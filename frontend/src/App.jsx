
import { useEffect, useState } from "react";
import "./App.css";

function App() {
  const [students, setStudents] = useState([]);

  const [form, setForm] = useState({
    name: "",
    department: "",
    email: "",
  });

  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchStudents = async () => {
    try {
      const response = await fetch("https://student-management-system-sg2q.onrender.com/students");
      if (!response.ok) throw new Error("Failed to fetch students");
      const data = await response.json();
      setStudents(data);
    } catch (error) {
      console.error(error);
      alert("Cannot connect to backend. Check your server!");
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const resetForm = () => {
    setForm({ name: "", department: "", email: "" });
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const url = editingId
        ? `http://localhost:3000/students/${editingId}`
        : "http://localhost:3000/students";

      const response = await fetch(url, {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || result.error || "Request failed");
      }

      alert(result.message || "Operation successful!");
      resetForm();
      await fetchStudents();
    } catch (error) {
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (student) => {
    setForm({
      name: student.name,
      department: student.department,
      email: student.email || "",
    });

    setEditingId(student.id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this student?")) {
      return;
    }

    try {
      const response = await fetch(
        `http://localhost:3000/students/${id}`,
        { method: "DELETE" }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || result.error || "Delete failed");
      }

      alert(result.message || "Student deleted successfully!");
      await fetchStudents();
    } catch (error) {
      alert(error.message);
    }
  };

  return (
    <div className="app-container">
      <header className="topbar">
        <div className="brand">
          <div className="brand-icon">S</div>
          <span>Student<span className="highlight">Hub</span></span>
        </div>
        <span className="system-label">STUDENT MANAGEMENT SYSTEM</span>
      </header>

      <main className="dashboard">
        <section className="welcome">
          <div>
            <p className="eyebrow">MANAGEMENT DASHBOARD</p>
            <h1>Student Management</h1>
            <p className="subtitle">
              Manage your student records in one place.
            </p>
          </div>
          <div className="welcome-icon">🎓</div>
        </section>

        <section className="stats-grid">
          <div className="stat-card">
            <span className="stat-icon">👨‍🎓</span>
            <div>
              <p>Total Students</p>
              <h2>{students.length}</h2>
            </div>
          </div>

          <div className="stat-card">
            <span className="stat-icon">🏫</span>
            <div>
              <p>Departments</p>
              <h2>
                {new Set(
                  students.map((s) => s.department).filter(Boolean)
                ).size}
              </h2>
            </div>
          </div>
        </section>

        <section className="panel">
          <div className="section-heading">
            <div>
              <h2>{editingId ? "Update Student" : "Add New Student"}</h2>
              <p>Enter the student information below.</p>
            </div>
            <span className="heading-icon">✚</span>
          </div>

          <form onSubmit={handleSubmit} className="student-form">
            <div className="form-group">
              <label>Student Name</label>
              <input
                name="name"
                placeholder="Enter student name"
                value={form.name}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Department</label>
              <input
                name="department"
                placeholder="e.g. CSE, IT, ECE"
                value={form.department}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Email Address</label>
              <input
                type="email"
                name="email"
                placeholder="student@example.com"
                value={form.email}
                onChange={handleChange}
              />
            </div>

            <div className="form-actions">
              <button className="primary-btn" type="submit" disabled={loading}>
                {loading
                  ? "Please wait..."
                  : editingId
                  ? "Update Student"
                  : "+ Add Student"}
              </button>

              {editingId && (
                <button
                  className="cancel-btn"
                  type="button"
                  onClick={resetForm}
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </section>

        <section className="panel">
          <div className="section-heading">
            <div>
              <h2>Student Records</h2>
              <p>View and manage all registered students.</p>
            </div>
            <span className="record-count">{students.length} Records</span>
          </div>

          {students.length === 0 ? (
            <div className="empty-state">
              <span>📚</span>
              <h3>No students found</h3>
              <p>Add your first student to get started.</p>
            </div>
          ) : (
            <div className="table-wrapper">
              <table className="student-table">
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Department</th>
                    <th>Email</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {students.map((student) => (
                    <tr key={student.id}>
                      <td>
                        <div className="student-name">
                          <span className="avatar">
                            {student.name.charAt(0).toUpperCase()}
                          </span>
                          <strong>{student.name}</strong>
                        </div>
                      </td>

                      <td>
                        <span className="department-badge">
                          {student.department}
                        </span>
                      </td>

                      <td>{student.email || "Not provided"}</td>

                      <td>
                        <div className="action-buttons">
                          <button
                            className="edit-btn"
                            onClick={() => handleEdit(student)}
                          >
                            Edit
                          </button>

                          <button
                            className="delete-btn"
                            onClick={() => handleDelete(student.id)}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <footer>
          StudentHub © 2026 | Built with React, Node.js & MySQL
        </footer>
      </main>
    </div>
  );
}

export default App;
