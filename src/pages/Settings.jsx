import { useState } from "react";
import DashboardLayout from "../layouts/DashboardLayout";
import styles from "./Settings.module.css";

function Settings() {
  const [company, setCompany] = useState(() => {
    return (
      JSON.parse(localStorage.getItem("meezak-company-settings")) || {
        name: "Meezak Technologies",
        email: "info@meezak.com",
        phone: "",
        address: "",
      }
    );
  });

  const [account, setAccount] = useState(() => ({
    name: "HR Administrator",
    email: localStorage.getItem("meezak-user-email") || "",
  }));

  const [preferences, setPreferences] = useState(() => {
    return (
      JSON.parse(localStorage.getItem("meezak-preferences")) || {
        currency: "NGN",
        dateFormat: "DD/MM/YYYY",
      }
    );
  });

  const [message, setMessage] = useState("");

  function handleCompanyChange(e) {
    setCompany({ ...company, [e.target.name]: e.target.value });
  }

  function handleAccountChange(e) {
    setAccount({ ...account, [e.target.name]: e.target.value });
  }

  function handlePreferenceChange(e) {
    setPreferences({ ...preferences, [e.target.name]: e.target.value });
  }

  function handleSave() {
    localStorage.setItem("meezak-company-settings", JSON.stringify(company));
    localStorage.setItem("meezak-preferences", JSON.stringify(preferences));

    setMessage("Settings saved successfully!");

    setTimeout(() => {
      setMessage("");
    }, 3000);
  }

  return (
    <DashboardLayout>
      <div className={styles.settingsPage}>
        <div className={styles.pageHeader}>
          <div>
            <h1>Settings</h1>
            <p>Manage your company information and preferences.</p>
          </div>
        </div>

        {message && <div className={styles.successMessage}>{message}</div>}

        <section className={styles.settingsCard}>
          <h2>Company Information</h2>
          <p>Update your company's basic information.</p>

          <div className={styles.formGrid}>
            <div className={styles.formGroup}>
              <label>Company Name</label>
              <input
                name="name"
                value={company.name}
                onChange={handleCompanyChange}
              />
            </div>

            <div className={styles.formGroup}>
              <label>Company Email</label>
              <input
                type="email"
                name="email"
                value={company.email}
                onChange={handleCompanyChange}
              />
            </div>

            <div className={styles.formGroup}>
              <label>Phone Number</label>
              <input
                name="phone"
                value={company.phone}
                onChange={handleCompanyChange}
                placeholder="Enter company phone number"
              />
            </div>

            <div className={styles.formGroup}>
              <label>Company Address</label>
              <input
                name="address"
                value={company.address}
                onChange={handleCompanyChange}
                placeholder="Enter company address"
              />
            </div>
          </div>
        </section>

        <section className={styles.settingsCard}>
          <h2>Account Settings</h2>
          <p>View your administrator account details.</p>

          <div className={styles.formGrid}>
            <div className={styles.formGroup}>
              <label>Administrator Name</label>
              <input
                name="name"
                value={account.name}
                onChange={handleAccountChange}
              />
            </div>

            <div className={styles.formGroup}>
              <label>Email Address</label>
              <input
                type="email"
                name="email"
                value={account.email}
                onChange={handleAccountChange}
              />
            </div>
          </div>
        </section>

        <section className={styles.settingsCard}>
          <h2>Preferences</h2>
          <p>Choose your preferred currency and date format.</p>

          <div className={styles.formGrid}>
            <div className={styles.formGroup}>
              <label>Currency</label>
              <select
                name="currency"
                value={preferences.currency}
                onChange={handlePreferenceChange}
              >
                <option value="NGN">Nigerian Naira (NGN)</option>
                <option value="USD">US Dollar (USD)</option>
                <option value="GBP">British Pound (GBP)</option>
                <option value="EUR">Euro (EUR)</option>
              </select>
            </div>

            <div className={styles.formGroup}>
              <label>Date Format</label>
              <select
                name="dateFormat"
                value={preferences.dateFormat}
                onChange={handlePreferenceChange}
              >
                <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                <option value="MM/DD/YYYY">MM/DD/YYYY</option>
                <option value="YYYY-MM-DD">YYYY-MM-DD</option>
              </select>
            </div>
          </div>
        </section>

        <div className={styles.saveSection}>
          <button onClick={handleSave}>Save Changes</button>
        </div>
      </div>
    </DashboardLayout>
  );
}

export default Settings;
