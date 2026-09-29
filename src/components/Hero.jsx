import React, { useState } from 'react';
import { motion } from 'framer-motion';
import ReactCountUp from 'react-countup';
const CountUp = ReactCountUp.default || ReactCountUp;
import { Sparkles, Globe, Map, Compass, Users } from 'lucide-react';
import TripPlanner from './TripPlanner';
import './Hero.css';
import airplaneWindow from '../assets/images/airplane_window_1780759975271.png';

const Hero = ({ onGenerate, isGenerating }) => {
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e) => {
    const { clientX, clientY } = e;
    const x = (clientX / window.innerWidth - 0.5) * 2;
    const y = (clientY / window.innerHeight - 0.5) * 2;
    setMousePosition({ x, y });
  };

  return (
    <section className="hero-section" onMouseMove={handleMouseMove}>
      <div className="ambient-particles">
        {[...Array(20)].map((_, i) => (
          <motion.div key={i} className="particle" animate={{ y: [0, -100], opacity: [0, 0.5, 0] }} transition={{ duration: Math.random() * 5 + 5, repeat: Infinity }} style={{ left: `${Math.random() * 100}%`, top: `${Math.random() * 100}%`, width: '3px', height: '3px' }} />
        ))}
      </div>
      <div className="container hero-container">
        <div className="hero-content">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
            <div className="ai-badge glass"><Sparkles size={14} className="glow-icon" /> <span>AI Powered Travel Planning</span></div>
            <h1 className="hero-title">Travel Beyond<br /><span className="text-gradient">Boundaries</span></h1>
            <p className="hero-description">Discover destinations, build personalized itineraries, compare budgets, and plan your next adventure with the power of AI.</p>
            <div className="hero-buttons">
              <button className="btn-primary" onClick={onGenerate}>Plan My Trip</button>
            </div>
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.2 }} className="planner-wrapper">
            <TripPlanner onGenerate={onGenerate} isGenerating={isGenerating} />
          </motion.div>
        </div>
        <div className="hero-visual">
          <motion.div className="airplane-window-container" animate={{ x: mousePosition.x * -20, y: mousePosition.y * -20 }} transition={{ type: "spring", stiffness: 50 }}>
            <motion.div className="drift-wrapper" animate={{ y: [-10, 10, -10] }} transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}>
              <div className="window-frame">
                <img src={airplaneWindow} alt="Airplane Window View" className="window-image" />
                <div className="window-reflection"></div>
                <div className="window-glow"></div>
              </div>
            </motion.div>
          </motion.div>
          <motion.div className="stats-card glass" animate={{ y: mousePosition.y * -10 }} transition={{ type: "spring", stiffness: 40 }}>
            <div className="stat-item">
              <div className="stat-icon-wrapper orange"><Globe size={20} /></div>
              <div className="stat-info"><h3><CountUp end={180} duration={3} />+</h3><p>Countries</p></div>
            </div>
            <div className="stat-item">
              <div className="stat-icon-wrapper purple"><Map size={20} /></div>
              <div className="stat-info"><h3><CountUp end={25} duration={3} />K+</h3><p>Cities</p></div>
            </div>
            <div className="stat-item">
              <div className="stat-icon-wrapper green"><Users size={20} /></div>
              <div className="stat-info"><h3><CountUp end={5} duration={3} />M+</h3><p>Travelers</p></div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
