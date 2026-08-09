import { useEffect, useState } from "react";
import axios from "axios";
import "./App.css";

const API_URL = "http://127.0.0.1:8000/api/employees/";

function App() {
  const [employees, setEmployees] = useState([]);
  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    department: "",
    designation: "",
  });

  useEffect(() => {
    fetchEmployees();
  }, []);

  const fetchEmployees = async () => {
    try {
      const response = await axios.get(API_URL);
      setEmployees(response.data);
    } catch (error) {
      setMessage("Unable to connect to server.");
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      if (editingId) {
        await axios.put(`${API_URL}${editingId}/`, formData);
        setMessage("Employee updated successfully.");
      } else {
        await axios.post(API_URL, formData);
        setMessage("Employee added successfully.");
      }

      resetForm();
      fetchEmployees();

      setTimeout(() => {
        setMessage("");
      }, 3000);

    } catch (error) {
      if (error.response?.data?.email) {
        setMessage("This email already exists.");
      } else {
        setMessage("Something went wrong.");
      }
    }
  };

  const handleEdit = (employee) => {
    setEditingId(employee.id);

    setFormData({
      name: employee.name,
      email: employee.email,
      department: employee.department,
      designation: employee.designation,
    });

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this employee?"
    );

    if (!confirmed) {
      return;
    }

    try {
      await axios.delete(`${API_URL}${id}/`);

      setMessage("Employee deleted successfully.");

      fetchEmployees();

      setTimeout(() => {
        setMessage("");
      }, 3000);

    } catch (error) {
      setMessage("Unable to delete employee.");
    }
  };

  const resetForm = () => {
    setEditingId(null);

    setFormData({
      name: "",
      email: "",
      department: "",
      designation: "",
    });
  };

  const filteredEmployees = employees.filter((employee) =>
    employee.name.toLowerCase().includes(search.toLowerCase()) ||
    employee.email.toLowerCase().includes(search.toLowerCase()) ||
    employee.department.toLowerCase().includes(search.toLowerCase()) ||
    employee.designation.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="app">

      {/* Header */}
      <header className="header">
        <div>
          <h1>Employee Management</h1>
          <p>Manage your organization employees</p>
        </div>

        <div className="employee-count">
          <span>{employees.length}</span>
          <small>Employees</small>
        </div>
      </header>

      {/* Message */}
      {message && (
        <div className="message">
          {message}
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleSubmit} className="employee-form">

        <div className="form-header">
          <h2>
            {editingId ? "Update Employee" : "Add Employee"}
          </h2>

          {editingId && (
            <button
              type="button"
              className="cancel-btn"
              onClick={resetForm}
            >
              Cancel
            </button>
          )}
        </div>

        <div className="form-grid">

          <input
            type="text"
            name="name"
            placeholder="Full Name"
            value={formData.name}
            onChange={handleChange}
            required
          />

          <input
            type="email"
            name="email"
            placeholder="Email Address"
            value={formData.email}
            onChange={handleChange}
            required
          />

          <input
            type="text"
            name="department"
            placeholder="Department"
            value={formData.department}
            onChange={handleChange}
            required
          />

          <input
            type="text"
            name="designation"
            placeholder="Designation"
            value={formData.designation}
            onChange={handleChange}
            required
          />

        </div>

        <button className="primary-btn" type="submit">
          {editingId ? "Update Employee" : "Add Employee"}
        </button>

      </form>

      {/* Employee Section */}
      <section className="employees-section">

        <div className="section-header">

          <div>
            <h2>Employees</h2>
            <p>{filteredEmployees.length} employees found</p>
          </div>

          <input
            className="search-input"
            type="text"
            placeholder="Search employees..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

        </div>

        {/* Cards */}
        <div className="employee-list">

          {filteredEmployees.length === 0 ? (

            <div className="empty-state">
              <h3>No employees found</h3>
              <p>Try a different search or add a new employee.</p>
            </div>

          ) : (

            filteredEmployees.map((employee) => (

              <div className="employee-card" key={employee.id}>

                <div className="employee-top">

                  <div className="avatar">
                    {employee.name.charAt(0).toUpperCase()}
                  </div>

                  <div>
                    <h3>{employee.name}</h3>
                    <span className="employee-id">
                      Employee #{employee.id}
                    </span>
                  </div>

                </div>

                <div className="employee-info">

                  <p>
                    <strong>Email</strong>
                    {employee.email}
                  </p>

                  <p>
                    <strong>Department</strong>
                    {employee.department}
                  </p>

                  <p>
                    <strong>Designation</strong>
                    {employee.designation}
                  </p>

                </div>

                <div className="card-buttons">

                  <button
                    className="edit-btn"
                    onClick={() => handleEdit(employee)}
                  >
                    Edit
                  </button>

                  <button
                    className="delete-btn"
                    onClick={() => handleDelete(employee.id)}
                  >
                    Delete
                  </button>

                </div>

              </div>

            ))

          )}

        </div>

      </section>

    </div>
  );
}

export default App;