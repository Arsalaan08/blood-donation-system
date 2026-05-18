import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./SearchBlood.css";
import { searchDonors } from "../services/donorService";

function SearchBlood() {
  const navigate = useNavigate();

  // State Management
  const [selectedBloodGroup, setSelectedBloodGroup] = useState("");
  const [donors, setDonors] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const bloodGroups = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

  // Check authentication on mount
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      console.log("[SearchBlood] No token found, redirecting to login");
      navigate("/login");
    }
  }, [navigate]);

  /**
   * Handle blood group search
   */
  const handleSearch = async () => {
    // Validation
    if (!selectedBloodGroup || selectedBloodGroup.trim() === "") {
      console.warn("[SearchBlood] No blood group selected");
      setMessage("Please select a blood group");
      setError("");
      setDonors([]);
      setSearched(true);
      return;
    }

    console.log(`[SearchBlood] Starting search for blood group: ${selectedBloodGroup}`);
    setLoading(true);
    setMessage("");
    setError("");
    setSearched(false);

    try {
      // Call API
      const response = await searchDonors(selectedBloodGroup);
      
      console.log("[SearchBlood] Response received:", response);

      // Parse response - handle both formats
      const donorList = Array.isArray(response)
        ? response
        : response.data || [];

      console.log(`[SearchBlood] Parsed ${donorList.length} donors from response`);

      // Validate data
      if (!Array.isArray(donorList)) {
        throw new Error("Invalid response format: expected array or object.data");
      }

      // Update state
      setDonors(donorList);
      setSearched(true);

      // Set appropriate message
      if (donorList.length === 0) {
        console.log("[SearchBlood] No donors found");
        setMessage("No donors available");
      } else {
        console.log(`[SearchBlood] Found ${donorList.length} donor(s)`);
        setMessage(`Found ${donorList.length} donor${donorList.length !== 1 ? "s" : ""}`);
      }
    } catch (err) {
      console.error("[SearchBlood] Search error:", err);
      setError(err.message || "Failed to search donors");
      setMessage("");
      setDonors([]);
      setSearched(true);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Handle blood group button click
   */
  const handleBloodGroupClick = (group) => {
    console.log(`[SearchBlood] Blood group selected: ${group}`);
    setSelectedBloodGroup(group);
    setSearched(false);
    setDonors([]);
    setMessage("");
    setError("");
  };

  /**
   * Handle call donor action
   */
  const handleCallDonor = (phone) => {
    if (phone && phone !== "Not provided" && phone.trim() !== "") {
      console.log(`[SearchBlood] Calling donor at: ${phone}`);
      window.location.href = `tel:${phone}`;
    } else {
      alert("Phone number not available");
    }
  };

  return (
    <div className="search-blood-page">
      <div className="search-container">
        <h1>🩸 Search Blood Donors</h1>
        <p className="subtitle">Find available donors by blood group</p>

        {/* Blood Group Selection */}
        <div className="blood-group-selector">
          <h3>Select Blood Group:</h3>
          <div className="blood-group-buttons">
            {bloodGroups.map((group) => (
              <button
                key={group}
                className={`blood-group-btn ${
                  selectedBloodGroup === group ? "active" : ""
                }`}
                onClick={() => handleBloodGroupClick(group)}
              >
                {group}
              </button>
            ))}
          </div>
        </div>

        {/* Search Button */}
        <button
          className="btn-search"
          onClick={handleSearch}
          disabled={!selectedBloodGroup || loading}
        >
          {loading ? (
            <>
              <span className="spinner"></span> Searching...
            </>
          ) : (
            "Search Donors"
          )}
        </button>

        {/* Error Message */}
        {error && (
          <div className="message-alert error">
            <strong>Error:</strong> {error}
          </div>
        )}

        {/* Success/Info Message */}
        {message && !error && (
          <div className={`message-alert ${donors.length === 0 ? "info" : "success"}`}>
            {message}
          </div>
        )}

        {/* Results Section */}
        {searched && (
          <div className="results-section">
            {donors.length > 0 ? (
              <>
                <h2>
                  Found {donors.length} Donor{donors.length !== 1 ? "s" : ""} with blood group {selectedBloodGroup}
                </h2>
                <div className="donors-grid">
                  {donors.map((donor, index) => (
                    <div key={donor._id || index} className="donor-card">
                      <div className="donor-header">
                        <h3>👤 {donor.name || "N/A"}</h3>
                        <span className="blood-badge">{donor.bloodGroup}</span>
                      </div>

                      <div className="donor-details">
                        <p>
                          <strong>🩸 Blood Group:</strong> {donor.bloodGroup || "N/A"}
                        </p>
                        <p>
                          <strong>📍 City:</strong> {donor.city || "N/A"}
                        </p>
                        <p>
                          <strong>📞 Phone:</strong>{" "}
                          {donor.phone && donor.phone.trim() !== ""
                            ? donor.phone
                            : "Not provided"}
                        </p>
                        {donor.date && (
                          <p>
                            <strong>📅 Last Donated:</strong>{" "}
                            {new Date(donor.date).toLocaleDateString()}
                          </p>
                        )}
                        {donor.availability && (
                          <p>
                            <strong>✅ Status:</strong> {donor.availability}
                          </p>
                        )}
                      </div>

                      <button
                        className="btn-contact"
                        onClick={() => handleCallDonor(donor.phone)}
                      >
                        📞 Call Donor
                      </button>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="no-results">
                <p className="emoji">😔</p>
                <p>No donors available with blood group {selectedBloodGroup}.</p>
                <p className="hint">
                  Try another blood group to broaden your search.
                </p>
              </div>
            )}
          </div>
        )}

        {/* Info Box */}
        <div className="info-section">
          <h3>❓ Need to Know</h3>
          <div className="info-grid">
            <div className="info-item">
              <div className="info-icon">🔍</div>
              <h4>How it Works</h4>
              <p>
                Select a blood group and search our database of registered
                donors. Connect directly with available donors.
              </p>
            </div>
            <div className="info-item">
              <div className="info-icon">🚨</div>
              <h4>Emergency?</h4>
              <p>
                For emergency blood requests, visit the Emergency Request page
                and post your urgent need for faster response.
              </p>
            </div>
            <div className="info-item">
              <div className="info-icon">📝</div>
              <h4>Register Yourself</h4>
              <p>
                Haven't registered yet? Add yourself as a donor and help save
                lives. Your participation is valuable!
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default SearchBlood;
