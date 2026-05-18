import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { io } from "socket.io-client";

// FIXED API URL - Auto-detect environment
const API_BASE_URL =
  window.location.hostname === "localhost"
    ? "http://localhost:5000"
    : `http://${window.location.hostname}:5000`;

function Dashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);

  // ============== DONOR STATE ==============
  const [donors, setDonors] = useState([]);
  const [donorData, setDonorData] = useState({
    name: "",
    bloodGroup: "",
    city: "",
    phone: "",
    date: "",
  });

  // ============== REQUEST STATE ==============
  const [requests, setRequests] = useState([]);
  const [responses, setResponses] = useState([]);
  const [requestData, setRequestData] = useState({
    patientName: "",
    bloodGroup: "",
    hospital: "",
    city: "",
    contactNumber: "",
    urgencyLevel: "High",
  });

  // Get user from localStorage
  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  // Logout handler
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  // ============== FETCH DONORS ==============
  const fetchDonors = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/donors`);
      const data = await response.json();

      console.log("Fetched donors:", data);

      if (Array.isArray(data)) {
        setDonors(data);
      } else if (Array.isArray(data.donors)) {
        setDonors(data.donors);
      } else if (Array.isArray(data.data)) {
        setDonors(data.data);
      } else {
        setDonors([]);
      }
    } catch (err) {
      console.error("Error fetching donors:", err);
    }
  };

  // ============== FETCH REQUESTS ==============
  const fetchRequests = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/requests`);
      const data = await response.json();

      console.log("Fetched requests:", data);

      if (Array.isArray(data)) {
        setRequests(data);
      } else if (Array.isArray(data.data)) {
        setRequests(data.data);
      } else if (data.data && Array.isArray(data.data)) {
        setRequests(data.data);
      } else {
        setRequests([]);
      }
    } catch (err) {
      console.error("Error fetching requests:", err);
      setRequests([]);
    }
  };

  const fetchResponses = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/responses`);
      const data = await response.json();
      console.log("Fetched responses:", data);

      if (Array.isArray(data)) {
        setResponses(data);
      } else if (Array.isArray(data.data)) {
        setResponses(data.data);
      } else {
        setResponses([]);
      }
    } catch (err) {
      console.error("Error fetching responses:", err);
      setResponses([]);
    }
  };

  // Initial load
  useEffect(() => {
    console.log("Dashboard loaded - fetching donors, requests, and responses");
    fetchDonors();
    fetchRequests();
    fetchResponses();

    const socket = io(API_BASE_URL, {
      transports: ["websocket"],
    });

    socket.on("connect", () => {
      console.log("Dashboard socket connected", socket.id);
    });

    socket.on("new-donor-response", () => {
      fetchRequests();
      fetchResponses();
    });

    socket.on("disconnect", () => {
      console.log("Dashboard socket disconnected");
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  // ============== ADD DONOR ==============
  const addDonor = async (e) => {
    e.preventDefault();

    try {
      console.log("Submitting donor:", donorData);

      const response = await fetch(`${API_BASE_URL}/api/donors`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(donorData),
      });

      const result = await response.json();

      console.log("Donor added response:", result);

      if (response.ok) {
        alert("✅ Donor Added Successfully");

        await fetchDonors();

        setDonorData({
          name: "",
          bloodGroup: "",
          city: "",
          phone: "",
          date: "",
        });
      } else {
        alert(result.message || "Failed to add donor");
      }
    } catch (err) {
      console.error("Error adding donor:", err);
      alert("Backend connection failed");
    }
  };

  // ============== ADD REQUEST ==============
  const addRequest = async (e) => {
    e.preventDefault();

    try {
      console.log("Submitting request:", requestData);

      const response = await fetch(`${API_BASE_URL}/api/requests`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(requestData),
      });

      const result = await response.json();

      console.log("Request response:", result);

      if (response.ok) {
        alert("✅ Emergency Request Added Successfully");

        await fetchRequests();

        setRequestData({
          patientName: "",
          bloodGroup: "",
          hospital: "",
          city: "",
          contactNumber: "",
          urgencyLevel: "High",
        });
      } else {
        alert(result.message || "Failed to add request");
      }
    } catch (err) {
      console.error("Error adding request:", err);
      alert("Backend connection failed");
    }
  };

  return (
    <div
      style={{
        padding: "20px",
        fontFamily: "Arial",
        backgroundColor: "#f5f5f5",
        minHeight: "100vh",
      }}
    >
      {/* ============== HEADER WITH LOGOUT ============== */}
      <div style={headerStyle}>
        <h1
          style={{
            color: "darkred",
            margin: 0,
          }}
        >
          🩸 Smart Blood Donation System
        </h1>
        <div style={userSectionStyle}>
          {user && (
            <>
              <span style={userNameStyle}>👤 {user.name}</span>
              <button onClick={handleLogout} style={logoutButtonStyle}>
                Logout
              </button>
            </>
          )}
        </div>
      </div>

      {/* ============== ADD DONOR SECTION ============== */}
      <div style={cardStyle}>
        <h2>Add Donor</h2>

        <form onSubmit={addDonor}>
          <input
            type="text"
            placeholder="Name"
            value={donorData.name}
            onChange={(e) =>
              setDonorData({
                ...donorData,
                name: e.target.value,
              })
            }
            required
            style={inputStyle}
          />

          <input
            type="text"
            placeholder="Blood Group"
            value={donorData.bloodGroup}
            onChange={(e) =>
              setDonorData({
                ...donorData,
                bloodGroup: e.target.value,
              })
            }
            required
            style={inputStyle}
          />

          <input
            type="text"
            placeholder="City"
            value={donorData.city}
            onChange={(e) =>
              setDonorData({
                ...donorData,
                city: e.target.value,
              })
            }
            required
            style={inputStyle}
          />

          <input
            type="text"
            placeholder="Phone Number"
            value={donorData.phone}
            onChange={(e) =>
              setDonorData({
                ...donorData,
                phone: e.target.value,
              })
            }
            required
            style={inputStyle}
          />

          <input
            type="date"
            value={donorData.date}
            onChange={(e) =>
              setDonorData({
                ...donorData,
                date: e.target.value,
              })
            }
            required
            style={inputStyle}
          />

          <button type="submit" style={buttonStyle}>
            Add Donor
          </button>
        </form>
      </div>

      {/* ============== AVAILABLE DONORS LIST ============== */}
      <div style={cardStyle}>
        <h2>Available Donors</h2>

        {donors.length === 0 ? (
          <p>No donors available</p>
        ) : (
          donors.map((donor, index) => (
            <div key={donor._id || index} style={donorCardStyle}>
              <h3>{donor.name}</h3>

              <p>
                <strong>Blood Group:</strong> {donor.bloodGroup}
              </p>

              <p>
                <strong>City:</strong> {donor.city}
              </p>

              <p>
                <strong>Phone:</strong> {donor.phone}
              </p>

              <p>
                <strong>Last Donated:</strong>{" "}
                {donor.date
                  ? new Date(donor.date).toLocaleDateString("en-IN")
                  : "Not recorded"}
              </p>
            </div>
          ))
        )}
      </div>

      {/* ============== EMERGENCY REQUEST SECTION ============== */}
      <div style={cardStyle}>
        <h2 style={{ color: "darkred" }}>🚨 Emergency Blood Requests</h2>

        <form onSubmit={addRequest}>
          <input
            type="text"
            placeholder="Patient Name"
            value={requestData.patientName}
            onChange={(e) =>
              setRequestData({
                ...requestData,
                patientName: e.target.value,
              })
            }
            required
            style={inputStyle}
          />

          <input
            type="text"
            placeholder="Blood Group Needed"
            value={requestData.bloodGroup}
            onChange={(e) =>
              setRequestData({
                ...requestData,
                bloodGroup: e.target.value,
              })
            }
            required
            style={inputStyle}
          />

          <input
            type="text"
            placeholder="Hospital"
            value={requestData.hospital}
            onChange={(e) =>
              setRequestData({
                ...requestData,
                hospital: e.target.value,
              })
            }
            required
            style={inputStyle}
          />

          <input
            type="text"
            placeholder="City"
            value={requestData.city}
            onChange={(e) =>
              setRequestData({
                ...requestData,
                city: e.target.value,
              })
            }
            required
            style={inputStyle}
          />

          <input
            type="text"
            placeholder="Contact Number (Optional)"
            value={requestData.contactNumber}
            onChange={(e) =>
              setRequestData({
                ...requestData,
                contactNumber: e.target.value,
              })
            }
            style={inputStyle}
          />

          <select
            value={requestData.urgencyLevel}
            onChange={(e) =>
              setRequestData({
                ...requestData,
                urgencyLevel: e.target.value,
              })
            }
            style={inputStyle}
          >
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
            <option value="Critical">Critical</option>
          </select>

          <button type="submit" style={buttonStyle}>
            Add Request
          </button>
        </form>

        {/* ============== ACTIVE REQUESTS LIST ============== */}
        <div style={{ marginTop: "30px" }}>
          <h3 style={{ color: "darkred", marginBottom: "15px" }}>
            Active Emergency Requests ({requests.length})
          </h3>

          {requests.length === 0 ? (
            <p style={{ color: "#666", fontStyle: "italic" }}>
              No emergency requests at the moment
            </p>
          ) : (
            requests.map((request, index) => {
              const acceptedResponses = responses.filter(
                (resp) => String(resp.requestId) === String(request._id)
              );

              return (
                <div key={request._id || index} style={emergencyRequestCardStyle}>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "start",
                    }}
                  >
                    <div style={{ flex: 1 }}>
                      <h4 style={{ margin: "0 0 10px 0", color: "#c33" }}>
                        🚨 {request.patientName}
                      </h4>

                      <p style={{ margin: "5px 0" }}>
                        <strong>Blood Group:</strong>
                        <span style={bloodGroupBadgeStyle}>
                          {request.bloodGroup}
                        </span>
                      </p>

                      <p style={{ margin: "5px 0" }}>
                        <strong>Hospital:</strong> {request.hospital}
                      </p>

                      <p style={{ margin: "5px 0" }}>
                        <strong>City:</strong> {request.city}
                      </p>

                      {request.contactNumber && (
                        <p style={{ margin: "5px 0" }}>
                          <strong>Contact:</strong> {request.contactNumber}
                        </p>
                      )}

                      <p style={{ margin: "5px 0" }}>
                        <strong>Urgency:</strong>
                        <span
                          style={{
                            ...urgencyBadgeStyle,
                            backgroundColor:
                              request.urgencyLevel === "Critical"
                                ? "#ff4444"
                                : request.urgencyLevel === "High"
                                ? "#ff8800"
                                : request.urgencyLevel === "Medium"
                                ? "#ffaa00"
                                : "#00aa00",
                          }}
                        >
                          {request.urgencyLevel}
                        </span>
                      </p>

                      <p style={{ margin: "5px 0" }}>
                        <strong>Status:</strong> {request.status || "Open"}
                      </p>
                    </div>

                    <div style={{ textAlign: "right" }}>
                      <p
                        style={{
                          fontSize: "12px",
                          color: "#999",
                          margin: 0,
                        }}
                      >
                        {request.createdAt
                          ? new Date(request.createdAt).toLocaleDateString(
                              "en-IN",
                              {
                                year: "numeric",
                                month: "short",
                                day: "numeric",
                                hour: "2-digit",
                                minute: "2-digit",
                              }
                            )
                          : "Date not available"}
                      </p>
                    </div>
                  </div>

                  {acceptedResponses.length > 0 && (
                    <div style={acceptedCardStyle}>
                      <h4>Accepted Donor(s)</h4>
                      {acceptedResponses.map((resp) => (
                        <div key={resp._id} style={acceptedItemStyle}>
                          <div>
                            <strong>{resp.donorName}</strong> — {resp.bloodGroup}
                          </div>
                          <div>{resp.phone}</div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}

// ============== STYLES ==============

const headerStyle = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  marginBottom: "30px",
  backgroundColor: "white",
  padding: "20px",
  borderRadius: "10px",
  boxShadow: "0px 2px 5px rgba(0,0,0,0.1)",
};

const userSectionStyle = {
  display: "flex",
  alignItems: "center",
  gap: "15px",
};

const userNameStyle = {
  fontSize: "14px",
  color: "#333",
  fontWeight: "bold",
};

const logoutButtonStyle = {
  backgroundColor: "#c33",
  color: "white",
  padding: "8px 15px",
  border: "none",
  borderRadius: "5px",
  cursor: "pointer",
  fontSize: "14px",
  fontWeight: "bold",
  transition: "background 0.3s",
};

const cardStyle = {
  backgroundColor: "white",
  border: "1px solid #ddd",
  padding: "20px",
  marginBottom: "30px",
  borderRadius: "10px",
  boxShadow: "0px 2px 5px rgba(0,0,0,0.1)",
};

const donorCardStyle = {
  border: "1px solid #ccc",
  padding: "15px",
  marginBottom: "15px",
  borderRadius: "8px",
  backgroundColor: "#fafafa",
};

const emergencyRequestCardStyle = {
  border: "2px solid #ff4444",
  borderLeft: "6px solid #ff4444",
  padding: "15px",
  marginBottom: "15px",
  borderRadius: "8px",
  backgroundColor: "#fff5f5",
};

const bloodGroupBadgeStyle = {
  backgroundColor: "#ff4444",
  color: "white",
  padding: "2px 8px",
  borderRadius: "4px",
  fontWeight: "bold",
  fontSize: "14px",
  marginLeft: "5px",
};

const urgencyBadgeStyle = {
  color: "white",
  padding: "4px 10px",
  borderRadius: "4px",
  fontWeight: "bold",
  fontSize: "12px",
  marginLeft: "8px",
  display: "inline-block",
};

const acceptedCardStyle = {
  backgroundColor: "#fff7f7",
  border: "1px solid #ffcccc",
  padding: "12px",
  borderRadius: "8px",
  marginTop: "15px",
};

const acceptedItemStyle = {
  padding: "8px 0",
  borderBottom: "1px solid #fde8e8",
  color: "#333",
};

const inputStyle = {
  width: "100%",
  padding: "10px",
  marginBottom: "10px",
  borderRadius: "5px",
  border: "1px solid #ccc",
  boxSizing: "border-box",
};

const buttonStyle = {
  backgroundColor: "darkred",
  color: "white",
  padding: "10px 20px",
  border: "none",
  borderRadius: "5px",
  cursor: "pointer",
  fontWeight: "bold",
  width: "100%",
};

export default Dashboard;