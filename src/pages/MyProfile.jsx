import { useRef, useState } from "react";
import DashboardLayout from "../layouts/DashboardLayout";
import { useEmployees } from "../context/EmployeesContext";
import styles from "./MyProfile.module.css";

function readProfile(key) {
  try {
    return JSON.parse(localStorage.getItem(key) || "{}");
  } catch {
    return {};
  }
}

function MyProfile() {
  const { employees, setEmployees } = useEmployees();

  const userRole = localStorage.getItem("meezak-user-role") || "";
  const userEmail = (localStorage.getItem("meezak-user-email") || "")
    .toLowerCase()
    .trim();

  const userId = localStorage.getItem("meezak-user-id");
  const isEmployee = userRole === "Employee";

  const employee = isEmployee
    ? employees.find(
        (item) =>
          (userEmail && item.email?.toLowerCase() === userEmail) ||
          (userId && String(item.id) === String(userId)),
      )
    : null;

  const profileKey = `meezak-profile-${userRole}-${encodeURIComponent(
    userEmail || userId || "account",
  )}`;

  const savedProfile = readProfile(profileKey);

  const [profilePicture, setProfilePicture] = useState(
    employee?.profilePicture || savedProfile.profilePicture || "",
  );

  const [formData, setFormData] = useState({
    name:
      employee?.name ||
      savedProfile.name ||
      (userRole === "HR Administrator" ? "HR Administrator" : userEmail),
    email: employee?.email || userEmail,
    phone: employee?.phone || savedProfile.phone || "",
    address: employee?.address || savedProfile.address || "",
    role: employee?.role || userRole,
    department:
      employee?.department || savedProfile.department || "Administration",
    employmentType:
      employee?.employmentType || savedProfile.employmentType || "Full-time",
    joinDate: employee?.joinDate || savedProfile.joinDate || "",
  });

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const fileInputRef = useRef(null);

  const initials = formData.name
    .split(" ")
    .filter(Boolean)
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  function handlePictureChange(event) {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image.");
      setMessage("");
      event.target.value = "";
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setError("Image size must not exceed 2MB.");
      setMessage("");
      event.target.value = "";
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      setProfilePicture(reader.result);
      setMessage("Picture selected. Click Save Changes to keep it.");
      setError("");
    };

    reader.onerror = () => {
      setError("Unable to read this image. Please try another one.");
      setMessage("");
    };

    reader.readAsDataURL(file);
    event.target.value = "";
  }

  function handleRemovePicture() {
    setProfilePicture("");
    setMessage("Picture removed. Click Save Changes to confirm.");
    setError("");
  }

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  function handleSave() {
    setIsSaving(true);
    setMessage("");
    setError("");

    try {
      const updatedProfile = {
        ...formData,
        phone: formData.phone.trim(),
        address: formData.address.trim(),
        profilePicture,
      };

      localStorage.setItem(profileKey, JSON.stringify(updatedProfile));

      if (employee) {
        const updatedEmployees = employees.map((item) =>
          String(item.id) === String(employee.id)
            ? {
                ...item,
                phone: updatedProfile.phone,
                address: updatedProfile.address,
                profilePicture,
              }
            : item,
        );

        localStorage.setItem(
          "meezak-employees",
          JSON.stringify(updatedEmployees),
        );

        setEmployees(updatedEmployees);
      }
      setFormData(updatedProfile);

      window.dispatchEvent(new Event("meezak-profile-updated"));

      setMessage("Your profile has been updated successfully.");
    } catch (saveError) {
      console.error("Profile save error:", saveError);

      setError("Unable to save your profile. Please try again.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <DashboardLayout>
      <section className={styles.profile}>
        <div className={styles.heading}>
          <div>
            <h1>My Profile</h1>
            <p>View and manage your personal information.</p>
          </div>
        </div>

        {message && <p className={styles.success}>{message}</p>}

        {error && <p className={styles.error}>{error}</p>}

        <div className={styles.profileCard}>
          <div className={styles.profileTop}>
            <div className={styles.pictureSection}>
              {profilePicture ? (
                <img
                  src={profilePicture}
                  alt="Profile"
                  className={styles.profilePicture}
                />
              ) : (
                <div className={styles.avatar}>{initials || "U"}</div>
              )}

              <div className={styles.pictureActions}>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                >
                  Upload Picture
                </button>

                {profilePicture && (
                  <button
                    type="button"
                    className={styles.removeButton}
                    onClick={handleRemovePicture}
                  >
                    Remove
                  </button>
                )}

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handlePictureChange}
                  hidden
                />
              </div>

              <small>Image formats supported. Maximum size 2MB.</small>
            </div>

            <div className={styles.profileIdentity}>
              <h2>{formData.name}</h2>
              <p>{formData.role}</p>
              <span>{formData.department}</span>
            </div>
          </div>

          <div>
            <div className={styles.sectionHeading}>
              <h2>Personal Information</h2>
              <p>Your basic account information.</p>
            </div>

            <div className={styles.formGrid}>
              <label>
                Full Name
                <input type="text" value={formData.name} readOnly />
              </label>

              <label>
                Email Address
                <input type="email" value={formData.email} readOnly />
              </label>

              <label>
                Phone Number
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="Enter phone number"
                />
              </label>

              <label>
                Department
                <input type="text" value={formData.department} readOnly />
              </label>

              <label>
                Job Title
                <input type="text" value={formData.role} readOnly />
              </label>

              <label>
                Employment Type
                <input type="text" value={formData.employmentType} readOnly />
              </label>

              <label>
                Date Joined
                <input
                  type="text"
                  value={
                    formData.joinDate
                      ? new Date(formData.joinDate).toLocaleDateString()
                      : "Not available"
                  }
                  readOnly
                />
              </label>

              <label className={styles.fullWidth}>
                Residential Address
                <textarea
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  placeholder="Enter your address"
                  rows="3"
                />
              </label>
            </div>

            <div className={styles.formActions}>
              <button type="button" onClick={handleSave} disabled={isSaving}>
                {isSaving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </div>
        </div>
      </section>
    </DashboardLayout>
  );
}

export default MyProfile;
