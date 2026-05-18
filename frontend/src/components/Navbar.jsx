import React, { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { io } from "socket.io-client";
import "./Navbar.css";
import { useTheme } from "../context/ThemeContext";

const API_BASE_URL =
  window.location.hostname === "localhost"
    ? "http://localhost:5000"
    : `http://${window.location.hostname}:5000`;

function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showNotifications, setShowNotifications] = useState(false);
  const [toast, setToast] = useState(null);
  const token = localStorage.getItem("token");
  const user = localStorage.getItem("user") ? JSON.parse(localStorage.getItem("user")) : null;

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setMobileOpen(false);
    navigate("/login");
  };

  const isActive = (path) => location.pathname === path;

  useEffect(() => {
    if (!token) return;

    const socket = io(API_BASE_URL, {
      transports: ["websocket"],
    });

    socket.on("connect", () => {
      console.log("Notification socket connected", socket.id);
    });

    socket.on("new-emergency-request", (data) => {
      const notification = {
        id: Date.now(),
        title: `Urgent ${data.bloodGroup} request in ${data.city}`,
        detail: `${data.urgencyLevel} priority`,
        time: new Date().toLocaleTimeString(),
      };
      setNotifications((prev) => [notification, ...prev]);
      setUnreadCount((prev) => prev + 1);
      setToast(notification.title);
      setTimeout(() => setToast(null), 5000);
    });

    return () => {
      socket.disconnect();
    };
  }, [token]);

  const handleNotificationsToggle = () => {
    setShowNotifications((prev) => !prev);
    setUnreadCount(0);
  };

  const { theme, toggleTheme } = useTheme();

  return (
    <nav className="navbar">
      <div className="navbar-container">
        {/* Logo */}
        <Link to="/" className="navbar-logo">
          🩸 Smart Blood Donation
        </Link>

        {/* Mobile Toggle */}
        <div
          className="mobile-toggle"
          onClick={() => setMobileOpen(!mobileOpen)}
        >
          <span></span>
          <span></span>
          <span></span>
        </div>

        {/* Navigation Links */}
        <ul className={`navbar-menu ${mobileOpen ? "active" : ""}`}>
          <li className="navbar-item">
            <Link
              to="/"
              className={`navbar-link ${isActive("/") ? "active" : ""}`}
              onClick={() => setMobileOpen(false)}
            >
              Home
            </Link>
          </li>

          {token && (
            <>
              <li className="navbar-item">
                <Link
                  to="/add-donor"
                  className={`navbar-link ${isActive("/add-donor") ? "active" : ""}`}
                  onClick={() => setMobileOpen(false)}
                >
                  Add Donor
                </Link>
              </li>

              <li className="navbar-item">
                <Link
                  to="/emergency"
                  className={`navbar-link ${isActive("/emergency") ? "active" : ""}`}
                  onClick={() => setMobileOpen(false)}
                >
                  Emergency Request
                </Link>
              </li>

              <li className="navbar-item">
                <Link
                  to="/search-blood"
                  className={`navbar-link ${isActive("/search-blood") ? "active" : ""}`}
                  onClick={() => setMobileOpen(false)}
                >
                  Search Blood
                </Link>
              </li>

              <li className="navbar-item">
                <Link
                  to="/dashboard"
                  className={`navbar-link ${isActive("/dashboard") ? "active" : ""}`}
                  onClick={() => setMobileOpen(false)}
                >
                  Dashboard
                </Link>
              </li>
            </>
          )}

          <li className="navbar-item">
            <Link
              to="/about"
              className={`navbar-link ${isActive("/about") ? "active" : ""}`}
              onClick={() => setMobileOpen(false)}
            >
              About
            </Link>
          </li>

          {/* Auth Links */}
          <li className="navbar-item notification-wrapper">
            {token ? (
              <>
                <div className="theme-toggle-wrapper">
                  <button className={`theme-toggle ${theme === "dark" ? "dark" : "light"}`} onClick={toggleTheme} aria-label="Toggle theme" type="button">
                    <span className="toggle-knob" />
                    <svg className="icon icon-sun" viewBox="0 0 24 24" width="16" height="16" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.5" />
                      <g stroke="currentColor" strokeWidth="1.5"><path d="M12 2v2"/><path d="M12 20v2"/><path d="M4.93 4.93l1.41 1.41"/><path d="M17.66 17.66l1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="M4.93 19.07l1.41-1.41"/><path d="M17.66 6.34l1.41-1.41"/></g>
                    </svg>
                    <svg className="icon icon-moon" viewBox="0 0 24 24" width="16" height="16" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z" stroke="currentColor" strokeWidth="1.5"/>
                    </svg>
                  </button>
                </div>
                <button
                  className="notification-bell"
                  onClick={handleNotificationsToggle}
                  type="button"
                >
                  🔔
                  {unreadCount > 0 && (
                    <span className="notification-badge">{unreadCount}</span>
                  )}
                </button>
                {showNotifications && (
                  <div className="notification-dropdown">
                    <div className="notification-header">Notifications</div>
                    {notifications.length === 0 ? (
                      <div className="notification-empty">No new alerts</div>
                    ) : (
                      notifications.map((note) => (
                        <div key={note.id} className="notification-item">
                          <strong>{note.title}</strong>
                          <p>{note.detail}</p>
                          <span>{note.time}</span>
                        </div>
                      ))
                    )}
                  </div>
                )}
                <div className="auth-section">
                  <span className="user-name">👤 {user?.name}</span>
                  <button className="logout-btn" onClick={handleLogout}>
                    Logout
                  </button>
                </div>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="navbar-link"
                  onClick={() => setMobileOpen(false)}
                >
                  Login
                </Link>
                <Link
                  to="/signup"
                  className="navbar-link signup-link"
                  onClick={() => setMobileOpen(false)}
                >
                  Sign Up
                </Link>
              </>
            )}
          </li>
        </ul>
      </div>
      {toast && <div className="notification-toast">{toast}</div>}
    </nav>
  );
}

export default Navbar;
