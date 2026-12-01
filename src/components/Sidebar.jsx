import { useState, useRef, useEffect } from "react";
import { NavLink, useNavigate, Link } from "react-router-dom";
import styles from "./Sidebar.module.css";

function Sidebar() {
  const navigate = useNavigate();
  const sidebarRef = useRef(null);

  const [showLogoutModal, setShowLogoutModal] = useState(false);

  const userRole = localStorage.getItem("meezak-user-role");
  const isHR = userRole === "HR Administrator";

  useEffect(() => {
    const sidebar = sidebarRef.current;

    if (!sidebar) return;

    const savedPosition = sessionStorage.getItem("meezak-sidebar-scroll");

    if (savedPosition !== null) {
      sidebar.scrollTop = Number(savedPosition);
    }

    function saveScrollPosition() {
      sessionStorage.setItem("meezak-sidebar-scroll", sidebar.scrollTop);
    }

    sidebar.addEventListener("scroll", saveScrollPosition);

    return () => {
      sidebar.removeEventListener("scroll", saveScrollPosition);
    };
  }, []);

  function handleSidebarKeyDown(event) {
    const sidebar = sidebarRef.current;

    if (!sidebar) return;

    const scrollAmount = 80;

    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        sidebar.scrollTop += scrollAmount;
        break;

      case "ArrowUp":
        event.preventDefault();
        sidebar.scrollTop -= scrollAmount;
        break;

      case "PageDown":
        event.preventDefault();
        sidebar.scrollTop += sidebar.clientHeight * 0.8;
        break;

      case "PageUp":
        event.preventDefault();
        sidebar.scrollTop -= sidebar.clientHeight * 0.8;
        break;

      case "Home":
        event.preventDefault();
        sidebar.scrollTop = 0;
        break;

      case "End":
        event.preventDefault();
        sidebar.scrollTop = sidebar.scrollHeight;
        break;

      default:
        break;
    }
  }

  function handleLogout() {
    localStorage.removeItem("meezak-user-role");
    localStorage.removeItem("meezak-user-email");
    localStorage.removeItem("meezak-user-id");

    sessionStorage.removeItem("meezak-sidebar-scroll");

    navigate("/login", { replace: true });
  }

  const linkClass = ({ isActive }) => (isActive ? styles.active : "");

  return (
    <aside
      ref={sidebarRef}
      className={styles.sidebar}
      tabIndex={0}
      aria-label="Main navigation"
      onKeyDown={handleSidebarKeyDown}
    >
      <Link
        to={isHR ? "/dashboard" : "/employee-dashboard"}
        className={styles.logoLink}
      >
        <h2 className={styles.logo}>
          <span>Meezak </span> HR.
        </h2>
      </Link>

      <p className={styles.sectionTitle}>MAIN MENU</p>

      <nav>
        <ul className={styles.navList}>
          {isHR ? (
            <>
              <li>
                <NavLink to="/dashboard" className={linkClass}>
                  Dashboard
                </NavLink>
              </li>

              <li>
                <NavLink to="/activity" className={linkClass}>
                  Activity Log
                </NavLink>
              </li>

              <li>
                <NavLink to="/tasks" className={linkClass}>
                  My Tasks
                </NavLink>
              </li>

              <li>
                <NavLink to="/employees" className={linkClass}>
                  Employees
                </NavLink>
              </li>

              <li>
                <NavLink to="/departments" className={linkClass}>
                  Departments
                </NavLink>
              </li>

              <li>
                <NavLink to="/attendance" className={linkClass}>
                  Attendance
                </NavLink>
              </li>

              <li>
                <NavLink to="/attendance-reports" className={linkClass}>
                  Attendance Reports
                </NavLink>
              </li>

              <li>
                <NavLink to="/biometric-import" className={linkClass}>
                  Biometric Import
                </NavLink>
              </li>

              <li>
                <NavLink to="/leave" className={linkClass}>
                  Leave Management
                </NavLink>
              </li>

              <li>
                <NavLink to="/public-holidays" className={linkClass}>
                  Public Holidays
                </NavLink>
              </li>

              <li>
                <NavLink to="/my-leave" className={linkClass}>
                  Apply for Leave
                </NavLink>
              </li>

              <li>
                <NavLink to="/payroll" className={linkClass}>
                  Payroll
                </NavLink>
              </li>
            </>
          ) : (
            <>
              <li>
                <NavLink to="/my-leave" className={linkClass}>
                  My Leave
                </NavLink>
              </li>

              <li>
                <NavLink to="/my-payslips" className={linkClass}>
                  My Payslips
                </NavLink>
              </li>
            </>
          )}
        </ul>
      </nav>

      <p className={styles.sectionTitle}>SUPPORT</p>

      <nav>
        <ul className={styles.navList}>
          <li>
            <NavLink to="/help" className={linkClass}>
              Help & Support
            </NavLink>
          </li>
        </ul>
      </nav>

      {isHR && (
        <>
          <p className={styles.sectionTitle}>PREFERENCES</p>

          <nav>
            <ul className={styles.navList}>
              <li>
                <NavLink to="/settings" className={linkClass}>
                  Settings
                </NavLink>
              </li>
            </ul>
          </nav>
        </>
      )}

      <div className={styles.logoutSection}>
        <button
          type="button"
          onClick={() => setShowLogoutModal(true)}
          className={styles.logoutButton}
        >
          Logout
        </button>
      </div>

      {showLogoutModal && (
        <div className={styles.modalOverlay}>
          <div
            className={styles.logoutModal}
            role="dialog"
            aria-modal="true"
            aria-labelledby="logoutTitle"
          >
            <div className={styles.logoutIcon}>!</div>

            <h3 id="logoutTitle">Confirm Logout</h3>

            <p>Are you sure you want to log out of your Meezak HR account?</p>

            <div className={styles.modalActions}>
              <button
                type="button"
                className={styles.cancelButton}
                onClick={() => setShowLogoutModal(false)}
              >
                Cancel
              </button>

              <button
                type="button"
                className={styles.confirmLogoutButton}
                onClick={handleLogout}
              >
                Yes, Log Out
              </button>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
}

export default Sidebar;
