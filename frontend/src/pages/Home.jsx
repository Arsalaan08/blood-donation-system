import React from "react";
import { Link } from "react-router-dom";
import "./Home.css";

function Home() {
  const token = localStorage.getItem("token");

  return (
    <div className="home">
      {/* Hero Section */}
      <section className="hero">
        <div className="hero-content">
          <h1>Save Lives, Donate Blood</h1>
          <p>Join our community of blood donors and help people in need</p>
          <div className="hero-buttons">
            {token ? (
              <>
                <Link to="/add-donor" className="btn btn-primary">
                  Become a Donor
                </Link>
                <Link to="/search-blood" className="btn btn-secondary">
                  Search Blood
                </Link>
              </>
            ) : (
              <>
                <Link to="/signup" className="btn btn-primary">
                  Get Started
                </Link>
                <Link to="/login" className="btn btn-secondary">
                  Login
                </Link>
              </>
            )}
          </div>
        </div>
        <div className="hero-image">
          <div className="blood-drop">🩸</div>
        </div>
      </section>

      {/* Why Donate Blood */}
      <section className="section why-donate">
        <h2>Why Donate Blood?</h2>
        <div className="cards-grid">
          <div className="card">
            <div className="card-icon">❤️</div>
            <h3>Save Lives</h3>
            <p>One blood donation can save up to three lives</p>
          </div>
          <div className="card">
            <div className="card-icon">💪</div>
            <h3>Health Benefits</h3>
            <p>Regular blood donation helps maintain good health</p>
          </div>
          <div className="card">
            <div className="card-icon">🤝</div>
            <h3>Help Community</h3>
            <p>Be part of a community that cares for each other</p>
          </div>
          <div className="card">
            <div className="card-icon">⚡</div>
            <h3>Quick Process</h3>
            <p>Donation takes only 10-15 minutes of your time</p>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="section features">
        <h2>Our Features</h2>
        <div className="features-grid">
          <div className="feature-item">
            <div className="feature-number">1</div>
            <h3>Register as Donor</h3>
            <p>Sign up and add your blood group information to our database</p>
          </div>
          <div className="feature-item">
            <div className="feature-number">2</div>
            <h3>Real-Time Requests</h3>
            <p>Receive emergency blood requests in real-time when needed</p>
          </div>
          <div className="feature-item">
            <div className="feature-number">3</div>
            <h3>Quick Search</h3>
            <p>Find available donors instantly by blood group and location</p>
          </div>
          <div className="feature-item">
            <div className="feature-number">4</div>
            <h3>Direct Contact</h3>
            <p>Connect directly with donors through phone and contact details</p>
          </div>
        </div>
      </section>

      {/* Emergency Support */}
      <section className="section emergency-support">
        <div className="emergency-content">
          <h2>🚨 Emergency Blood Support</h2>
          <p>
            In emergency situations, our platform helps connect hospitals with
            available blood donors in minutes. Post emergency requests and get
            immediate response from donors in your area.
          </p>
          {token && (
            <Link to="/emergency" className="btn btn-danger">
              Post Emergency Request
            </Link>
          )}
        </div>
      </section>

      {/* Real Time Donor Search */}
      <section className="section donor-search">
        <h2>Real-Time Donor Search</h2>
        <div className="search-info">
          <p>
            Search for available donors by blood group and find them instantly.
            Our advanced search feature helps you locate donors near you.
          </p>
          {token && (
            <Link to="/search-blood" className="btn btn-primary">
              Search Donors
            </Link>
          )}
        </div>
        <div className="blood-groups">
          {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map((group) => (
            <div key={group} className="blood-group-badge">
              {group}
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="footer">
        <div className="footer-content">
          <div className="footer-section">
            <h4>Smart Blood Donation</h4>
            <p>Saving lives through blood donation</p>
          </div>
          <div className="footer-section">
            <h4>Contact</h4>
            <p>Email: 2023cs_mohammedarsalaanameer_b@nie.ac.in</p>
            <p>Email: 2023cs_kumarapuvishal_b@nie.ac.in</p>
            <p>Phone: 8277112800</p>
            <p>Phone: 9692503678</p>
          </div>
          <div className="footer-section">
            <h4>Follow Us</h4>
            <p>Facebook | Twitter | Instagram</p>
          </div>
        </div>
        <div className="footer-bottom">
          <p>&copy; 2026 Smart Blood Donation. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}

export default Home;
