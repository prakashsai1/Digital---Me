
import React from "react";

function Navbar() {
  return (
    <nav className="navbar">
      <a href="#home" className="brand">
        <span className="brand-icon">D</span>
        <span>
          DIGITAL ME<span className="brand-dot">.</span>
        </span>
      </a>

      <div className="nav-links">
        <a href="#home">Home</a>
        <a href="#modes">Explore Modes</a>
        <a href="#intelligence">AI Intelligence</a>
      </div>

      <a href="#modes" className="nav-button">
        Get Started <span>↗</span>
      </a>
    </nav>
  );
}

export default Navbar;
