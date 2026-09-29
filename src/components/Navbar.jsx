import React, { useState, useEffect } from 'react';
import { NavLink, Link } from 'react-router-dom';
import { Plane } from 'lucide-react';
import './Navbar.css';

const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <nav className={`navbar ${scrolled ? 'scrolled glass' : ''}`}>
      <div className="container navbar-container">
        <Link to="/" className="navbar-logo">
          <Plane className="logo-icon" size={24} color="var(--primary-accent)" />
          <div className="logo-text">
            <h2>TravelSphere <span>AI</span></h2>
          </div>
        </Link>
        <ul className="navbar-links">
          <li><NavLink to="/" end className={({ isActive }) => isActive ? "active" : ""}>Home</NavLink></li>
          <li><NavLink to="/explore-india" className={({ isActive }) => isActive ? "active" : ""}>Explore India</NavLink></li>
          <li><NavLink to="/world-tours" className={({ isActive }) => isActive ? "active" : ""}>World Tours</NavLink></li>
          <li><NavLink to="/ai-planner" className={({ isActive }) => isActive ? "active" : ""}>AI Planner</NavLink></li>
          <li><NavLink to="/destinations" className={({ isActive }) => isActive ? "active" : ""}>Destinations</NavLink></li>
          <li><NavLink to="/contact" className={({ isActive }) => isActive ? "active" : ""}>Contact</NavLink></li>
        </ul>
        <div className="navbar-actions">
          <Link to="/ai-planner" className="btn-primary">Start Planning</Link>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
