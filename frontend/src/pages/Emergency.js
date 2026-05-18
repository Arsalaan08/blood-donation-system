import React, { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { io } from "socket.io-client";
import "./Emergency.css";

const API_BASE_URL =
  window.location.hostname === "localhost"
    ? "http://localhost:5000"
    : `http://${window.location.hostname}:5000`;

function Emergency() {
  const navigate = useNavigate();

  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [showResponseModal, setShowResponseModal] = useState(false);
  const [responseLoading, setResponseLoading] = useState(false);
  const [responseMessage, setResponseMessage] = useState("");
  const [toast, setToast] = useState(null);
  const [responses, setResponses] = useState([]);

  const [formData, setFormData] = useState({
    patientName: "",
    bloodGroup: "",
    hospital: "",
    city: "",
    contactNumber: "",
    urgencyLevel: "High",
  });

  const [responseData, setResponseData] = useState({
    donorName: "",
    phone: "",
    bloodGroup: "",
    city: "",
    availability: "Available",
  });

  const token = localStorage.getItem("token");

  const fetchRequests = useCallback(async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/requests`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        const requestList = Array.isArray(data) ? data : data.data || [];
        setRequests(requestList);
      }
    } catch (error) {
      console.error("Error fetching requests:", error);
    }
  }, [token]);

  const fetchResponses = useCallback(async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/responses`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (response.ok) {
        const data = await response.json();
        const list = Array.isArray(data) ? data : data.data || [];
        setResponses(list);
      }
    } catch (error) {
      console.error("Error fetching responses:", error);
    }
  }, [token]);

  // Check authentication
  useEffect(() => {
    if (!token) {
      navigate("/login");
    } else {
      fetchRequests();
      fetchResponses();
    }
  }, [navigate, token, fetchRequests, fetchResponses]);

  useEffect(() => {
    if (!token) return;

    const socket = io(API_BASE_URL, {
      transports: ["websocket"],
    });

    socket.on("connect", () => {
      console.log("Emergency socket connected", socket.id);
    });

    socket.on("new-donor-response", (data) => {
      setToast({
        type: "success",
        text: `New donor response from ${data.donorName} for request ${data.patientName}`,
      });
      fetchResponses();
      fetchRequests();
    });

    return () => {
      socket.disconnect();
    };
  }, [token, fetchRequests, fetchResponses]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(timer);
  }, [toast]);

  const addRequest = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      const response = await fetch(`${API_BASE_URL}/api/requests`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        setMessage("✅ Emergency Request Added Successfully");
        setToast({ type: "success", text: "Emergency request posted." });
        setFormData({
          patientName: "",
          bloodGroup: "",
          hospital: "",
          city: "",
          contactNumber: "",
          urgencyLevel: "High",
        });

        fetchRequests();
        setTimeout(() => setMessage(""), 3000);
      } else {
        const errorBody = await response.json();
        setMessage("❌ " + (errorBody.message || "Failed to add request"));
        setToast({ type: "error", text: errorBody.message || "Failed to add request" });
      }
    } catch (error) {
      console.error("Error adding request:", error);
      setMessage("❌ Error: " + error.message);
      setToast({ type: "error", text: error.message });
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const openResponseModal = (request) => {
    setSelectedRequest(request);
    setResponseData({
      donorName: "",
      phone: "",
      bloodGroup: request.bloodGroup || "",
      city: request.city || "",
      availability: "Available",
    });
    setResponseMessage("");
    setShowResponseModal(true);
  };

  const closeResponseModal = () => {
    setShowResponseModal(false);
    setSelectedRequest(null);
  };

  const handleResponseChange = (e) => {
    const { name, value } = e.target;
    setResponseData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const submitResponse = async (e) => {
    e.preventDefault();
    if (!selectedRequest) return;

    setResponseLoading(true);
    setResponseMessage("");

    try {
      const response = await fetch(`${API_BASE_URL}/api/responses`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          requestId: selectedRequest._id,
          patientName: selectedRequest.patientName,
          donorName: responseData.donorName,
          phone: responseData.phone,
          bloodGroup: responseData.bloodGroup,
          city: responseData.city,
          availability: responseData.availability,
        }),
      });

      const result = await response.json();

      if (response.ok) {
        setResponseMessage("✅ Response submitted successfully. The requester will be contacted.");
        setToast({ type: "success", text: "Donor response saved successfully." });
        fetchResponses();
        fetchRequests();
        setTimeout(() => closeResponseModal(), 2200);
      } else {
        setResponseMessage(result.message || "❌ Failed to submit response.");
        setToast({ type: "error", text: result.message || "Failed to submit response." });
      }
    } catch (error) {
      console.error("Error submitting response:", error);
      setResponseMessage("❌ Error: " + error.message);
      setToast({ type: "error", text: error.message });
    } finally {
      setResponseLoading(false);
    }
  };

  // Get urgency color
  const getUrgencyColor = (level) => {
    const colors = {
      Critical: "#ff4444",
      High: "#ff8800",
      Medium: "#ffaa00",
      Low: "#00aa00",
    };
    return colors[level] || "#ff8800";
  };

  const formatDate = (dateString) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="emergency-page">
      <div className="emergency-container">
        <h1>🚨 Emergency Blood Requests</h1>
        <p className="subtitle">
          Post urgent blood requests and connect with available donors instantly
        </p>

        {message && <div className="message-alert">{message}</div>}

        {/* Form Section */}
        <form className="emergency-form" onSubmit={addRequest}>
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="patientName">Patient Name *</label>
              <input
                type="text"
                id="patientName"
                name="patientName"
                value={formData.patientName}
                onChange={handleChange}
                placeholder="Patient name"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="bloodGroup">Blood Group *</label>
              <select
                id="bloodGroup"
                name="bloodGroup"
                value={formData.bloodGroup}
                onChange={handleChange}
                required
              >
                <option value="">Select Blood Group</option>
                <option value="A+">A+</option>
                <option value="A-">A-</option>
                <option value="B+">B+</option>
                <option value="B-">B-</option>
                <option value="AB+">AB+</option>
                <option value="AB-">AB-</option>
                <option value="O+">O+</option>
                <option value="O-">O-</option>
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="hospital">Hospital *</label>
              <input
                type="text"
                id="hospital"
                name="hospital"
                value={formData.hospital}
                onChange={handleChange}
                placeholder="Hospital name"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="city">City *</label>
              <input
                type="text"
                id="city"
                name="city"
                value={formData.city}
                onChange={handleChange}
                placeholder="City"
                required
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="contactNumber">Contact Number (Optional)</label>
              <input
                type="tel"
                id="contactNumber"
                name="contactNumber"
                value={formData.contactNumber}
                onChange={handleChange}
                placeholder="Contact number"
              />
            </div>

            <div className="form-group">
              <label htmlFor="urgencyLevel">Urgency Level *</label>
              <select
                id="urgencyLevel"
                name="urgencyLevel"
                value={formData.urgencyLevel}
                onChange={handleChange}
                required
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Critical">Critical</option>
              </select>
            </div>
          </div>

          <button type="submit" className="btn-submit" disabled={loading}>
            {loading ? "Posting..." : "🚨 Post Emergency Request"}
          </button>
        </form>

        {/* Requests List */}
        <div className="requests-section">
          <h2>Active Emergency Requests ({requests.length})</h2>

          {requests.length === 0 ? (
            <div className="no-requests">
              <p>No emergency requests at the moment</p>
            </div>
          ) : (
            <div className="requests-grid">
              {requests.map((req, index) => (
                <div key={index} className="request-card"
                  style={{ borderLeftColor: getUrgencyColor(req.urgencyLevel) }}
                >
                  <div className="request-header">
                    <h3>🚨 {req.patientName}</h3>
                    <span
                      className="urgency-badge"
                      style={{ backgroundColor: getUrgencyColor(req.urgencyLevel) }}
                    >
                      {req.urgencyLevel}
                    </span>
                  </div>

                  <div className="request-details">
                    <p>
                      <strong>🩸 Blood Group:</strong> {req.bloodGroup}
                    </p>
                    <p>
                      <strong>🏥 Hospital:</strong> {req.hospital}
                    </p>
                    <p>
                      <strong>📍 City:</strong> {req.city}
                    </p>
                    <p>
                      <strong>📞 Contact:</strong>{" "}
                      {req.contactNumber || "Not provided"}
                    </p>
                  </div>

                  <div className="request-timestamp">
                    {formatDate(req.createdAt)}
                  </div>

                  {responses.filter((resp) => String(resp.requestId) === String(req._id)).length > 0 && (
                    <div className="accepted-donors-card">
                      <h4>✅ Accepted Donor</h4>
                      {responses
                        .filter((resp) => String(resp.requestId) === String(req._id))
                        .map((resp) => (
                          <div key={resp._id} className="accepted-donor-item">
                            <p>
                              <strong>{resp.donorName}</strong> — {resp.bloodGroup}
                            </p>
                            <p>{resp.phone}</p>
                          </div>
                        ))}
                    </div>
                  )}

                  <button className="btn-donate" onClick={() => openResponseModal(req)}>
                    💉 Donate Now
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {toast && (
        <div className={`toast-message ${toast.type === "error" ? "toast-error" : "toast-success"}`}>
          {toast.text}
        </div>
      )}

      {showResponseModal && (
        <div className="modal-overlay" onClick={closeResponseModal}>
          <div className="response-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Donate to {selectedRequest.patientName}</h2>
              <button className="modal-close" onClick={closeResponseModal}>
                ✕
              </button>
            </div>
            <p className="modal-subtitle">
              Respond to this emergency request for {selectedRequest.bloodGroup} in {selectedRequest.city}.
            </p>

            <form className="response-form" onSubmit={submitResponse}>
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="donorName">Donor Name *</label>
                  <input
                    type="text"
                    id="donorName"
                    name="donorName"
                    value={responseData.donorName}
                    onChange={handleResponseChange}
                    placeholder="Enter your name"
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="phone">Phone Number *</label>
                  <input
                    type="tel"
                    id="phone"
                    name="phone"
                    value={responseData.phone}
                    onChange={handleResponseChange}
                    placeholder="Enter your phone number"
                    required
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="bloodGroup">Blood Group *</label>
                  <select
                    id="bloodGroup"
                    name="bloodGroup"
                    value={responseData.bloodGroup}
                    onChange={handleResponseChange}
                    required
                  >
                    <option value="">Select Blood Group</option>
                    <option value="A+">A+</option>
                    <option value="A-">A-</option>
                    <option value="B+">B+</option>
                    <option value="B-">B-</option>
                    <option value="AB+">AB+</option>
                    <option value="AB-">AB-</option>
                    <option value="O+">O+</option>
                    <option value="O-">O-</option>
                  </select>
                </div>
                <div className="form-group">
                  <label htmlFor="city">City / Location *</label>
                  <input
                    type="text"
                    id="city"
                    name="city"
                    value={responseData.city}
                    onChange={handleResponseChange}
                    placeholder="Enter your city"
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="availability">Availability *</label>
                <select
                  id="availability"
                  name="availability"
                  value={responseData.availability}
                  onChange={handleResponseChange}
                  required
                >
                  <option value="Available">Available</option>
                  <option value="Unavailable">Unavailable</option>
                </select>
              </div>

              {responseMessage && <div className="message-alert">{responseMessage}</div>}

              <button type="submit" className="btn-submit" disabled={responseLoading}>
                {responseLoading ? "Sending..." : "Submit Response"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}


export default Emergency;