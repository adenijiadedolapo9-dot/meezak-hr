import { useState } from "react";
import DashboardLayout from "../layouts/DashboardLayout";
import styles from "./HelpSupport.module.css";

const faqs = [
  {
    question: "How do I apply for leave?",
    answer:
      "Open My Leave from your sidebar, complete the leave application form and submit it. You can track your application status from the same page.",
  },
  {
    question: "How can I view my payslip?",
    answer:
      "Open My Payslips from your sidebar to view your available salary records and payment details.",
  },
  {
    question: "What should I do if I cannot log in?",
    answer:
      "Check that your email and password are correct. If you still cannot access your account, submit a support request.",
  },
  {
    question: "How do I update my employee information?",
    answer:
      "Contact the HR Administrator and request an update to your employee profile.",
  },
  {
    question: "How can I report an attendance issue?",
    answer:
      "Submit a support request and select Attendance as the category. Include the date and details of the issue.",
  },
];

function getSavedRequests() {
  try {
    const saved = JSON.parse(
      localStorage.getItem("meezak-support-requests") || "[]",
    );

    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

function HelpSupport() {
  const userEmail = localStorage.getItem("meezak-user-email") || "";
  const userRole = localStorage.getItem("meezak-user-role") || "";
  const isHR = userRole === "HR Administrator";

  const [requests, setRequests] = useState(getSavedRequests);
  const [openFaq, setOpenFaq] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [success, setSuccess] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("All");
  const [replyInputs, setReplyInputs] = useState({});
  const [replyingTo, setReplyingTo] = useState(null);

  const [formData, setFormData] = useState({
    subject: "",
    category: "General Enquiry",
    priority: "Normal",
    message: "",
  });

  const visibleRequests = isHR
    ? requests
    : requests.filter((request) => request.employeeEmail === userEmail);

  const filteredRequests = visibleRequests.filter((request) => {
    const search = searchTerm.toLowerCase();

    const matchesSearch =
      (request.subject || "").toLowerCase().includes(search) ||
      (request.employeeEmail || "").toLowerCase().includes(search) ||
      (request.category || "").toLowerCase().includes(search);

    const matchesStatus =
      selectedStatus === "All" || request.status === selectedStatus;

    return matchesSearch && matchesStatus;
  });

  function saveRequests(updatedRequests) {
    setRequests(updatedRequests);

    localStorage.setItem(
      "meezak-support-requests",
      JSON.stringify(updatedRequests),
    );
  }

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  function handleSubmit(event) {
    event.preventDefault();

    const newRequest = {
      id: Date.now(),
      employeeEmail: userEmail,
      userRole,
      subject: formData.subject.trim(),
      category: formData.category,
      priority: formData.priority,
      message: formData.message.trim(),
      status: "Open",
      hrReply: "",
      createdAt: new Date().toISOString(),
    };

    saveRequests([newRequest, ...requests]);

    setFormData({
      subject: "",
      category: "General Enquiry",
      priority: "Normal",
      message: "",
    });

    setShowForm(false);
    setSuccess("Your support request has been submitted successfully.");
  }

  function updateRequestStatus(requestId, newStatus) {
    const updatedRequests = requests.map((request) =>
      request.id === requestId ? { ...request, status: newStatus } : request,
    );

    saveRequests(updatedRequests);
    setSuccess("Support request status updated successfully.");
  }

  function handleReplyChange(requestId, value) {
    setReplyInputs((previous) => ({
      ...previous,
      [requestId]: value,
    }));
  }

  function sendReply(requestId) {
    const reply = (replyInputs[requestId] || "").trim();

    if (!reply) {
      setSuccess("Please enter a reply before sending.");
      return;
    }

    const updatedRequests = requests.map((request) =>
      request.id === requestId
        ? {
            ...request,
            hrReply: reply,
            repliedAt: new Date().toISOString(),
          }
        : request,
    );

    saveRequests(updatedRequests);

    setReplyInputs((previous) => ({
      ...previous,
      [requestId]: "",
    }));

    setReplyingTo(null);
    setSuccess("Your reply has been saved successfully.");
  }

  const openCount = requests.filter(
    (request) => request.status === "Open",
  ).length;

  const progressCount = requests.filter(
    (request) => request.status === "In Progress",
  ).length;

  const resolvedCount = requests.filter(
    (request) => request.status === "Resolved",
  ).length;

  return (
    <DashboardLayout>
      <section className={styles.support}>
        <div className={styles.heading}>
          <div>
            <h1>Help & Support</h1>
            <p>
              Find answers to common questions or contact the Meezak HR support
              team.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setShowForm((previous) => !previous);
              setSuccess("");
            }}
          >
            {showForm ? "Close Form" : "Submit a Request"}
          </button>
        </div>

        <div className={styles.welcomeCard}>
          <div>
            <span>SUPPORT CENTRE</span>
            <h2>How can we help you today?</h2>
            <p>
              Get help with your account, attendance, leave, payroll and other
              HR services.
            </p>
          </div>

          <div className={styles.welcomeIcon}>?</div>
        </div>

        {success && <p className={styles.success}>{success}</p>}

        {isHR && (
          <div className={styles.summary}>
            <div className={styles.summaryCard}>
              <p>Total Requests</p>
              <h2>{requests.length}</h2>
            </div>

            <div className={styles.summaryCard}>
              <p>Open</p>
              <h2>{openCount}</h2>
            </div>

            <div className={styles.summaryCard}>
              <p>In Progress</p>
              <h2>{progressCount}</h2>
            </div>

            <div className={styles.summaryCard}>
              <p>Resolved</p>
              <h2>{resolvedCount}</h2>
            </div>
          </div>
        )}

        {showForm && (
          <div className={styles.card}>
            <div className={styles.cardHeading}>
              <h2>Submit a Support Request</h2>
              <p>Tell us what you need help with.</p>
            </div>

            <form onSubmit={handleSubmit}>
              <div className={styles.formGrid}>
                <label>
                  Subject
                  <input
                    type="text"
                    name="subject"
                    value={formData.subject}
                    onChange={handleChange}
                    placeholder="Enter request subject"
                    required
                  />
                </label>

                <label>
                  Category
                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                  >
                    <option>General Enquiry</option>
                    <option>Account & Login</option>
                    <option>Attendance</option>
                    <option>Leave</option>
                    <option>Payroll</option>
                    <option>Technical Issue</option>
                    <option>Other</option>
                  </select>
                </label>

                <label>
                  Priority
                  <select
                    name="priority"
                    value={formData.priority}
                    onChange={handleChange}
                  >
                    <option>Low</option>
                    <option>Normal</option>
                    <option>High</option>
                    <option>Urgent</option>
                  </select>
                </label>
              </div>

              <label className={styles.messageField}>
                Description
                <textarea
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  placeholder="Describe the issue or question..."
                  rows="5"
                  required
                />
              </label>

              <button type="submit" className={styles.submitButton}>
                Submit Request
              </button>
            </form>
          </div>
        )}

        <div className={styles.contentGrid}>
          <div className={styles.card}>
            <div className={styles.cardHeading}>
              <h2>Frequently Asked Questions</h2>
              <p>Quick answers to common questions.</p>
            </div>

            <div className={styles.faqList}>
              {faqs.map((faq, index) => (
                <div className={styles.faqItem} key={faq.question}>
                  <button
                    type="button"
                    onClick={() => setOpenFaq(openFaq === index ? null : index)}
                  >
                    <span>{faq.question}</span>
                    <span>{openFaq === index ? "−" : "+"}</span>
                  </button>

                  {openFaq === index && (
                    <p className={styles.answer}>{faq.answer}</p>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className={styles.card}>
            <div className={styles.cardHeading}>
              <h2>Contact Support</h2>
              <p>Need additional assistance?</p>
            </div>

            <div className={styles.contactItem}>
              <span className={styles.contactIcon}>✉</span>
              <div>
                <strong>Email Support</strong>
                <p>hr@meezak.com</p>
              </div>
            </div>

            <div className={styles.contactItem}>
              <span className={styles.contactIcon}>◷</span>
              <div>
                <strong>Support Hours</strong>
                <p>Monday – Friday</p>
                <p>9:00 AM – 5:00 PM</p>
              </div>
            </div>

            <div className={styles.contactItem}>
              <span className={styles.contactIcon}>◎</span>
              <div>
                <strong>Support Requests</strong>
                <p>Submit a request through this page and track its status.</p>
              </div>
            </div>
          </div>
        </div>

        <div className={styles.card}>
          <div className={styles.cardHeading}>
            <h2>{isHR ? "All Support Requests" : "My Support Requests"}</h2>
            <p>
              {isHR
                ? "View and manage support requests submitted by all users."
                : "Track your support requests and HR responses."}
            </p>
          </div>

          {isHR && (
            <div className={styles.requestFilters}>
              <input
                type="search"
                placeholder="Search subject, email or category..."
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
              />

              <select
                value={selectedStatus}
                onChange={(event) => setSelectedStatus(event.target.value)}
              >
                <option value="All">All Statuses</option>
                <option value="Open">Open</option>
                <option value="In Progress">In Progress</option>
                <option value="Resolved">Resolved</option>
              </select>
            </div>
          )}

          {filteredRequests.length === 0 ? (
            <div className={styles.emptyState}>
              <h3>No support requests found</h3>
              <p>
                {isHR
                  ? "Requests submitted by employees will appear here."
                  : "Your submitted requests will appear here."}
              </p>
            </div>
          ) : (
            <div className={styles.requestList}>
              {filteredRequests.map((request) => (
                <div className={styles.requestItem} key={request.id}>
                  <div className={styles.requestDetails}>
                    <h3>{request.subject}</h3>

                    {isHR && (
                      <p className={styles.requestEmail}>
                        Submitted by: {request.employeeEmail}
                      </p>
                    )}

                    <p>
                      {request.category} · {request.priority} Priority
                    </p>

                    <p>{new Date(request.createdAt).toLocaleDateString()}</p>

                    <p className={styles.requestMessage}>{request.message}</p>

                    {request.hrReply && (
                      <div className={styles.hrReply}>
                        <strong>HR Response</strong>
                        <p>{request.hrReply}</p>
                        {request.repliedAt && (
                          <small>
                            Replied on{" "}
                            {new Date(request.repliedAt).toLocaleDateString()}
                          </small>
                        )}
                      </div>
                    )}
                  </div>

                  <div className={styles.requestActions}>
                    {isHR ? (
                      <>
                        <select
                          className={styles.statusSelect}
                          value={request.status}
                          onChange={(event) =>
                            updateRequestStatus(request.id, event.target.value)
                          }
                          aria-label={`Update status for ${request.subject}`}
                        >
                          <option value="Open">Open</option>
                          <option value="In Progress">In Progress</option>
                          <option value="Resolved">Resolved</option>
                        </select>

                        <button
                          type="button"
                          className={styles.replyButton}
                          onClick={() =>
                            setReplyingTo(
                              replyingTo === request.id ? null : request.id,
                            )
                          }
                        >
                          {replyingTo === request.id
                            ? "Close Reply"
                            : request.hrReply
                              ? "Edit Reply"
                              : "Reply"}
                        </button>
                      </>
                    ) : (
                      <span
                        className={`${styles.status} ${
                          request.status === "Resolved"
                            ? styles.resolved
                            : request.status === "In Progress"
                              ? styles.inProgress
                              : ""
                        }`}
                      >
                        {request.status}
                      </span>
                    )}
                  </div>

                  {isHR && replyingTo === request.id && (
                    <div className={styles.replyForm}>
                      <label>
                        Your response to the employee
                        <textarea
                          rows="4"
                          value={
                            replyInputs[request.id] ?? request.hrReply ?? ""
                          }
                          onChange={(event) =>
                            handleReplyChange(request.id, event.target.value)
                          }
                          placeholder="Write your response here..."
                        />
                      </label>

                      <button
                        type="button"
                        className={styles.submitButton}
                        onClick={() => sendReply(request.id)}
                      >
                        Send Reply
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </DashboardLayout>
  );
}

export default HelpSupport;
