import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import styles from "./DashboardLayout.module.css";


function DashboardLayout({ children }) {
  return (
    <div className={styles.layout}>
      <Sidebar />

      <div className={styles.content}>
        <Navbar />

        <main>{children}</main>
      </div>
    </div>
  );
}

export default DashboardLayout;
