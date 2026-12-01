import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useEmployees } from "../context/EmployeesContext";
import styles from "./Login.module.css";

function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { employees } = useEmployees();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
    role: "Employee",
  });

  const [error, setError] = useState("");

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
  }

  function handleSubmit(event) {
    event.preventDefault();
    setError("");

    const email = formData.email.trim().toLowerCase();
    const password = formData.password;

    const isHRAccount =
      email === "hr@meezak.com" && password === "MeezakHR123!";

    if (formData.role === "HR Administrator") {
      if (!isHRAccount) {
        setError("Invalid HR Administrator email or password.");
        return;
      }

      localStorage.setItem("meezak-user-role", "HR Administrator");
      localStorage.setItem("meezak-user-email", email);
      localStorage.removeItem("meezak-user-id");

      navigate("/dashboard");
      return;
    }

    let accounts = [];

    try {
      accounts = JSON.parse(
        localStorage.getItem("meezak-employee-accounts") || "[]",
      );
    } catch {
      setError("Unable to verify your account. Please try again.");
      return;
    }

    const account = Array.isArray(accounts)
      ? accounts.find(
          (item) => item.email === email && item.password === password,
        )
      : null;

    if (!account) {
      setError("Invalid email or password. Please register first.");
      return;
    }

    const employee = employees.find(
      (item) =>
        String(item.id) === String(account.employeeId) &&
        item.email?.trim().toLowerCase() === email,
    );

    if (!employee || employee.status !== "Active") {
      setError("Your employee account is inactive or unavailable. Contact HR.");
      return;
    }

    localStorage.setItem("meezak-user-role", "Employee");
    localStorage.setItem("meezak-user-email", email);
    localStorage.setItem("meezak-user-id", String(employee.id));

    navigate("/employee-dashboard");
  }

  return (
    <div className={styles.loginPage}>
      <div className={styles.loginCard}>
        <div className={styles.logo}>
          Meezak<span> HR.</span>
        </div>

        <div className={styles.heading}>
          <h1>Welcome Back</h1>
          <p>Sign in to access your Meezak HR account.</p>
        </div>

        {location.state?.message && (
          <p className={styles.successMessage}>{location.state.message}</p>
        )}

        <form onSubmit={handleSubmit}>
          <div className={styles.field}>
            <label>Email Address</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="Enter your email address"
              required
            />
          </div>

          <div className={styles.field}>
            <label>Password</label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Enter your password"
              required
            />
          </div>

          <div className={styles.field}>
            <label>Account Type</label>
            <select name="role" value={formData.role} onChange={handleChange}>
              <option>Employee</option>
              <option>HR Administrator</option>
            </select>
          </div>

          {error && <p className={styles.errorMessage}>{error}</p>}

          <button type="submit" className={styles.loginButton}>
            Sign In
          </button>
        </form>

        <p className={styles.registerLink}>
          New employee? <Link to="/register">Create an account</Link>
        </p>

        <p className={styles.footer}>Meezak HR Management System</p>
      </div>
    </div>
  );
}

export default Login;
