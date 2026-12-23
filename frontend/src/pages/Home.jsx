
import { useState } from "react";
import { useNavigate } from "react-router-dom";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import ModeCard from "../components/ModeCard";

function Home() {
  const [selectedMode, setSelectedMode] = useState(null);
  const navigate = useNavigate();

  const modes = [
    {
      id: "presentation",
      number: "01",
      icon: "◈",
      title: "Presentation Mode",
      subtitle: "Your digital identity",
      description:
        "Present your skills, experience, achievements and personal identity through an intelligent digital profile.",
      features: [
        "Personal Profile",
        "Skills & Experience",
        "Projects & Achievements",
      ],
      color: "purple",
    },
    {
      id: "companion",
      number: "02",
      icon: "✧",
      title: "Companion Mode",
      subtitle: "Your AI-powered companion",
      description:
        "An intelligent AI companion that understands your knowledge and communicates on your behalf.",
      features: [
        "AI Conversations",
        "Knowledge Retrieval",
        "Voice Communication",
      ],
      color: "blue",
    },
  ];

  const activeMode = modes.find(
    (mode) => mode.id === selectedMode
  );

  const handleExplore = () => {
    if (selectedMode === "companion") {
      navigate("/companion");
    } else if (selectedMode === "presentation") {
      navigate("/presentation");
    }
  };

  return (
    <div className="app">
      <Navbar />

      <main>
        <section className="hero" id="home">
          <div className="hero-content">
            <div className="eyebrow">
              <span className="status-dot"></span>
              YOUR PERSONAL AI ECOSYSTEM
            </div>

            <h1>
              One Identity.
              <br />
              <span>Two Experiences.</span>
            </h1>

            <p className="hero-description">
              Meet your digital self. An intelligent identity
              that represents who you are and communicates
              what makes you unique.
            </p>

            <div className="hero-actions">
              <a href="#modes" className="primary-button">
                Explore Digital Me →
              </a>

              <a href="#intelligence" className="secondary-button">
                Discover AI
              </a>
            </div>

            <div className="hero-note">
              ✦ Personal identity meets artificial intelligence
            </div>
          </div>

          <div className="hero-visual">
            <div className="orbit orbit-one"></div>
            <div className="orbit orbit-two"></div>

            <div className="identity-card">
              <div className="identity-symbol">D</div>
              <p>DIGITAL</p>
              <h2>ME</h2>
              <span>Your intelligent identity</span>
            </div>

            <div className="floating-tag tag-top">
              ✦ AI Powered
            </div>

            <div className="floating-tag tag-bottom">
              ◈ Digital Identity
            </div>
          </div>
        </section>

        <section className="modes-section" id="modes">
          <div className="section-heading">
            <div className="eyebrow">
              TWO MODES. ONE IDENTITY.
            </div>

            <h2>Choose Your Experience</h2>

            <p>
              Two intelligent ways to experience your digital identity.
            </p>
          </div>

          <div className="mode-grid">
            {modes.map((mode) => (
              <ModeCard
                key={mode.id}
                mode={mode}
                onSelect={setSelectedMode}
                isSelected={selectedMode === mode.id}
              />
            ))}
          </div>

          {activeMode && (
            <div className="selection-panel">
              <span className="status-dot"></span>

              <div>
                <strong>{activeMode.title} selected</strong>
                <p>{activeMode.description}</p>
              </div>

              <button onClick={() => setSelectedMode(null)}>
                Clear ×
              </button>

              <button onClick={handleExplore}>
                Explore Mode →
              </button>
            </div>
          )}
        </section>

        <section
          className="intelligence-section"
          id="intelligence"
        >
          <div className="section-heading">
            <div className="eyebrow">
              THE TECHNOLOGY BEHIND DIGITAL ME
            </div>

            <h2>One Shared Intelligence</h2>

            <p>
              Both experiences are powered by a shared AI foundation.
            </p>
          </div>

          <div className="intelligence-grid">
            <div className="intelligence-item">
              <span>✧</span>
              <h3>Large Language Models</h3>
              <p>
                Intelligent language understanding and generation.
              </p>
            </div>

            <div className="intelligence-item">
              <span>⌘</span>
              <h3>RAG & Knowledge</h3>
              <p>
                Retrieve relevant information from personal knowledge.
              </p>
            </div>

            <div className="intelligence-item">
              <span>♫</span>
              <h3>Voice Intelligence</h3>
              <p>
                Speech recognition and text-to-speech capabilities.
              </p>
            </div>

            <div className="intelligence-item">
              <span>◇</span>
              <h3>Privacy & Security</h3>
              <p>
                Authentication, authorization and access control.
              </p>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

export default Home;
