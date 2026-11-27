import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import ReactCountUp from 'react-countup';
import { Sparkles, Globe, Map, Users } from 'lucide-react';
import TripPlanner from './TripPlanner';
import './Hero.css';
import airplaneWindow from '../assets/images/airplane_window_1780759975271.png';

const CountUp = ReactCountUp.default || ReactCountUp;

const AMBIENT_PARTICLES = Array.from({ length: 18 }, (_, idx) => ({
  id: idx,
  left: `${(idx * 37 + 11) % 96}%`,
  top: `${(idx * 53 + 17) % 92}%`,
  duration: 5 + (idx % 5),
}));

const Hero = ({ tripParams, onParamsChange, onGenerate, isGenerating, onStartLiveRoute }) => {
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const navigate = useNavigate();

  const handleMouseMove = (e) => {
    const { clientX, clientY } = e;
    const x = (clientX / window.innerWidth - 0.5) * 2;
    const y = (clientY / window.innerHeight - 0.5) * 2;
    setMousePosition({ x, y });
  };

  return (
    <section className="hero-section" onMouseMove={handleMouseMove}>
      <div className="ambient-particles">
        {AMBIENT_PARTICLES.map((p) => (
          <motion.div
            key={p.id}
            className="particle"
            animate={{ y: [0, -100], opacity: [0, 0.5, 0] }}
            transition={{ duration: p.duration, repeat: Infinity }}
            style={{ left: p.left, top: p.top, width: '3px', height: '3px' }}
          />
        ))}
      </div>
      <div className="container hero-container">
        <div className="hero-content">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
            <div className="ai-badge glass">
              <Sparkles size={14} className="glow-icon" /> <span>Gemini AI + Smart Travel Predictor</span>
            </div>
            <h1 className="hero-title">
              Travel Beyond<br />
              <span className="text-gradient">Boundaries</span>
            </h1>
            <p className="hero-description">
              Predict the best Indian destinations for your budget, estimate realistic trip costs, and build personalized day-by-day itineraries across India.
            </p>
            <div className="hero-buttons" style={{ marginBottom: '24px' }}>
              <button type="button" className="btn-primary" onClick={() => navigate('/ai-planner')}>
                Open Full AI Predictor
              </button>
            </div>
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.2 }} className="planner-wrapper">
            <TripPlanner
              params={tripParams}
              onChange={onParamsChange}
              onGenerate={onGenerate}
              isGenerating={isGenerating}
              onStartLiveRoute={onStartLiveRoute}
              compact
            />
          </motion.div>
        </div>
        <div className="hero-visual">
          <motion.div className="airplane-window-container" animate={{ x: mousePosition.x * -20, y: mousePosition.y * -20 }} transition={{ type: 'spring', stiffness: 50 }}>
            <motion.div className="drift-wrapper" animate={{ y: [-10, 10, -10] }} transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}>
              <div className="window-frame">
                <img src={airplaneWindow} alt="Airplane Window View" className="window-image" />
                <div className="window-reflection"></div>
                <div className="window-glow"></div>
              </div>
            </motion.div>
          </motion.div>
          <motion.div className="stats-card glass" animate={{ y: mousePosition.y * -10 }} transition={{ type: 'spring', stiffness: 40 }}>
            <div className="stat-item">
              <div className="stat-icon-wrapper orange"><Globe size={20} /></div>
              <div className="stat-info"><h3><CountUp end={28} duration={3} />+</h3><p>States & UTs</p></div>
            </div>
            <div className="stat-item">
              <div className="stat-icon-wrapper purple"><Map size={20} /></div>
              <div className="stat-info"><h3><CountUp end={500} duration={3} />+</h3><p>Indian Cities</p></div>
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
