import React from "react";
import { Link } from "react-router-dom";
import "./aboutPage.scss";

const AboutPage = () => {
  const teamMembers = [
    {
      name: "Debangshu Mukherjee",
      role: "Full Stack Developer",
      image: "/team/Debangshu_photo.jpg",
      bio: "Full-stack developer passionate about creating seamless travel experiences.",
    },
  ];

  const stats = [
    { number: "50K+", label: "Happy Travelers" },
    { number: "100+", label: "Destinations" },
    { number: "15+", label: "Years Experience" },
    { number: "98%", label: "Satisfaction Rate" },
  ];

  return (
    <div className="aboutPage">
      {/* Hero Section */}
      <section className="hero">
        <div className="container">
          <h1>About WanderVista</h1>
          <p>
            A passion project designed to make travel dreams come true with
            personalized experiences and expert guidance.
          </p>
        </div>
      </section>

      {/* Mission Section */}
      <section className="mission-section">
        <div className="container grid-layout">
          <div className="text-content">
            <h2>The Mission</h2>
            <p>
              At WanderVista, the belief is that every journey should be
              extraordinary. The mission is to transform the way people travel
              by providing personalized, seamless, and unforgettable
              experiences.
            </p>
            <p>
              This project demonstrates that travel is more than just visiting
              new places – it's about creating memories, expanding horizons, and
              discovering the world's wonders through technology.
            </p>
            <div className="highlight">
              <div className="icon-wrapper">
                <span>🎯</span>
              </div>
              <div>
                <h3>Personalized Service</h3>
                <p>Every trip is tailored to your preferences.</p>
              </div>
            </div>
          </div>
          <div className="image-content">
            <img
              src="/bg_homepage.jpg"
              alt="Travel Planning - Beautiful landscape"
            />
            <div className="tag tag-bottom-left">
              <p>Trusted by 50K+ travelers</p>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="stats-section">
        <div className="container">
          {stats.map((stat, index) => (
            <div key={index} className="stat-item">
              <div className="number">{stat.number}</div>
              <div className="label">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Values Section */}
      <section className="values-section">
        <div className="container">
          <h2>Core Values of the Project</h2>
          <div className="grid-layout-3">
            <div className="value-card">
              <div className="icon">🤝</div>
              <h3>Trust & Reliability</h3>
              <p>
                Building applications based on trust, transparency, and
                consistent delivery of exceptional service.
              </p>
            </div>
            <div className="value-card">
              <div className="icon">✨</div>
              <h3>Excellence</h3>
              <p>
                Striving for excellence in every aspect of the service, from
                planning to execution and user experience.
              </p>
            </div>
            <div className="value-card">
              <div className="icon">🌍</div>
              <h3>Global Perspective</h3>
              <p>
                Embracing diversity and bringing a global perspective to help
                you explore the world's wonders.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Team Section */}
      <section className="team-section">
        <div className="container">
          <h2>Meet The Developer</h2>
          <div className="team-grid-single">
            {teamMembers.map((member, index) => (
              <div key={index} className="team-card">
                <img src={member.image} alt={member.name} />
                <div className="card-content">
                  <h3>{member.name}</h3>
                  <p className="role">{member.role}</p>
                  <p className="bio">{member.bio}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Story Section */}
      <section className="story-section">
        <div className="container grid-layout">
          <div className="image-content">
            <img src="/bg2.jpg" alt="Our Story" />
            <div className="tag tag-top-right">
              <p>Since 2024</p>
            </div>
          </div>
          <div className="text-content">
            <h2>Project Story</h2>
            <p>
              WanderVista was born from a simple idea: travel should be
              effortless and extraordinary. What started as a concept has grown
              into a trusted platform for travelers worldwide.
            </p>
            <p>
              The journey began with a passion for exploration and coding.
              Today, it continues to innovate, keeping core values at heart
              while embracing new technologies and destinations.
            </p>
            <div className="quote">
              <p>
                "We don't just plan trips; we create experiences that last a
                lifetime."
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta-section">
        <div className="container">
          <h2>Ready to Travel with Us?</h2>
          <p>Join our community and start planning your next adventure.</p>
          <Link to="/plan">
            <button>Start Planning</button>
          </Link>
        </div>
      </section>
    </div>
  );
};

export default AboutPage;
