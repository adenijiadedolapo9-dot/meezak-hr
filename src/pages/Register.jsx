import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useEmployees } from "../context/EmployeesContext";
import styles from "./Register.module.css";

function Register() {
  const navigate = useNavigate();
  const { employees } = useEmployees();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
    confirmPassword: "",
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

    const employee = employees.find(
      (item) => item.email?.trim().toLowerCase() === email,
    );

    if (!employee) {
      setError("This email is not registered with Meezak HR. Contact HR.");
      return;
    }

    if (employee.status !== "Active") {
      setError("Your employee account is not active. Contact HR.");
      return;
    }

    let accounts = [];

    try {
      accounts = JSON.parse(
        localStorage.getItem("meezak-employee-accounts") || "[]",
      );

      if (!Array.isArray(accounts)) {
        accounts = [];
      }
    } catch {
      setError("Unable to verify registration records. Please try again.");
      return;
    }

    const alreadyRegistered = accounts.some(
      (account) => account.email === email,
    );

    if (alreadyRegistered) {
      setError("You have already registered. Please sign in instead.");
      return;
    }

    if (formData.password.length < 8) {
      setError("Your password must contain at least 8 characters.");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError("Your passwords do not match.");
      return;
    }

    const newAccount = {
      employeeId: employee.id,
      email,
      password: formData.password,
    };

    localStorage.setItem(
      "meezak-employee-accounts",
      JSON.stringify([...accounts, newAccount]),
    );

    navigate("/", {
      state: { message: "Registration successful. Please sign in." },
    });
  }

  return (
    <div className={styles.registerPage}>
      <div className={styles.registerCard}>
        <div className={styles.logo}>
          Meezak<span> HR.</span>
        </div>

        <div className={styles.heading}>
          <h1>Create Your Account</h1>
          <p>Register with the company email address provided by HR.</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className={styles.field}>
            <label>Company Email Address</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="Enter your company email"
              required
            />
          </div>

          <div className={styles.field}>
            <label>Create Password</label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="At least 8 characters"
              minLength={8}
              required
            />
          </div>

          <div className={styles.field}>
            <label>Confirm Password</label>
            <input
              type="password"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              placeholder="Confirm your password"
              minLength={8}
              required
            />
          </div>

          {error && <p className={styles.error}>{error}</p>}

          <button type="submit" className={styles.registerButton}>
            Create Account
          </button>
        </form>

        <p className={styles.loginLink}>
          Already have an account? <Link to="/">Sign In</Link>
        </p>

        <p className={styles.footer}>Meezak HR Management System</p>
      </div>
    </div>
  );
}

export default Register;
