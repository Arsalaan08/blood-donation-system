import React from "react";
import "./About.css";

function About() {
  return (
    <div className="about-page">
      <div className="about-container">
        {/* Hero */}
        <section className="about-hero">
          <h1>About Smart Blood Donation</h1>
          <p>
            Connecting life-savers with life-changers to build a healthier world
          </p>
        </section>

        {/* Mission */}
        <section className="about-section">
          <h2>🎯 Our Mission</h2>
          <p>
            To revolutionize blood donation by creating a digital platform that
            connects donors with recipients instantly, ensuring no one dies from
            preventable blood transfusion shortages. We believe every blood drop
            can save a life, and technology should make saving lives as simple as
            possible.
          </p>
        </section>

        {/* Vision */}
        <section className="about-section">
          <h2>🌟 Our Vision</h2>
          <p>
            A world where blood donation is accessible, transparent, and
            immediate – where geography and timing are never barriers to saving
            a life.
          </p>
        </section>

        {/* Story */}
        <section className="about-section">
          <h2>📖 Our Story</h2>
          <p>
            Smart Blood Donation was founded with a simple yet powerful idea: to
            harness the power of technology to solve one of the most critical
            challenges in healthcare – blood availability.
          </p>
          <p>
            Every minute, someone needs blood. Every day, blood donations save
            lives. Yet, millions of people die because blood isn't available when
            needed. We decided to change this.
          </p>
          <p>
            Our platform bridges the gap between willing donors and urgent needs,
            making the donation process seamless and creating a community of
            life-savers who are always ready to help.
          </p>
        </section>

        {/* Why Us */}
        <section className="about-section">
          <h2>💪 Why Choose Us?</h2>
          <div className="features-list">
            <div className="feature">
              <h3>⚡ Real-Time Connection</h3>
              <p>
                Connect donors and recipients instantly without delays or
                bureaucracy
              </p>
            </div>
            <div className="feature">
              <h3>🔒 Secure & Verified</h3>
              <p>
                All donors are verified to ensure quality and safety of blood
                donations
              </p>
            </div>
            <div className="feature">
              <h3>🌍 Wide Network</h3>
              <p>
                Access to a growing network of donors and hospitals across the
                country
              </p>
            </div>
            <div className="feature">
              <h3>📱 Easy to Use</h3>
              <p>
                Simple, intuitive interface designed for everyone – technologist
                or not
              </p>
            </div>
            <div className="feature">
              <h3>🚀 24/7 Available</h3>
              <p>
                Always online and ready to help during emergencies and routine
                donations
              </p>
            </div>
            <div className="feature">
              <h3>💖 Community-Driven</h3>
              <p>
                Built on the principle that helping others is humanity's greatest
                strength
              </p>
            </div>
          </div>
        </section>

        {/* Team */}
        <section className="about-section">
          <h2>👥 Our Team</h2>
          <p>
            We are a diverse team of healthcare professionals, software engineers,
            and passionate volunteers dedicated to making blood donation simple,
            accessible, and life-saving.
          </p>
        </section>

        {/* Call to Action */}
        <section className="about-cta">
          <h2>Join Us in Saving Lives</h2>
          <p>
            Whether you want to donate blood, register your hospital, or
            contribute your skills – we need you!
          </p>
          <div className="cta-buttons">
            <a href="/add-donor" className="btn btn-primary">
              Become a Donor
            </a>
            <a href="/emergency" className="btn btn-secondary">
              Post Emergency Request
            </a>
          </div>
        </section>

        {/* Contact */}
        <section className="about-section">
          <h2>📞 Get in Touch</h2>
          <div className="contact-info">
            <p>
              <strong>Email:</strong> 2023cs_mohammedarsalaanameer_b@nie.ac.in
            </p>
            <p>
              <strong>Email:</strong> 2023cs_kumarapuvishal_b@nie.ac.in
            </p>
            <p>
              <strong>Phone:</strong> 8277112800
            </p>
            <p>
              <strong>Phone:</strong> 9692503678
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}

export default About;
