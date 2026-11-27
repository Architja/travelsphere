import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import './Pages.css';
import goaImg from '../assets/images/dest_goa_1780759988587.png';
import kashmirImg from '../assets/images/dest_kashmir_1780760001882.png';
import parisImg from '../assets/images/dest_paris_1780760055959.png';

const INDIA_STATES = [
  { name: 'Kerala', img: goaImg },
  { name: 'Rajasthan', img: parisImg },
  { name: 'Kashmir', img: kashmirImg },
  { name: 'Goa', img: goaImg },
  { name: 'Himachal Pradesh', img: kashmirImg },
];

const ExploreIndia = ({ onQuickPlan }) => {
  return (
    <div className="page-container">
      <div className="container">
        <div className="page-header">
          <h1 className="text-gradient" style={{ fontSize: '3rem' }}>Explore India</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Incredible places. Infinite experiences.</p>
        </div>

        <div className="page-hero-banner glass">
          <img src={kashmirImg} alt="Incredible India" className="banner-bg" />
          <div className="banner-content">
            <h2>Incredible India Awaits</h2>
            <p>From the Himalayas to the beaches, explore the diversity of India with smart budget & route predictions.</p>
            <button type="button" className="btn-primary" style={{ marginTop: '16px' }} onClick={() => onQuickPlan?.('Kashmir')}>
              Plan Your India Trip
            </button>
          </div>
        </div>

        <div style={{ marginBottom: '60px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
            <h2 style={{ fontSize: '1.8rem' }}>Popular States & Regions</h2>
            <Link to="/destinations" style={{ color: 'var(--primary-accent)', display: 'flex', alignItems: 'center', gap: '4px' }}>
              View All <ArrowRight size={16} />
            </Link>
          </div>
          <div className="destinations-grid">
            {INDIA_STATES.map((state, i) => (
              <motion.div
                key={state.name}
                className="dest-card"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.08 }}
                onClick={() => onQuickPlan?.(state.name)}
              >
                <img src={state.img} alt={state.name} />
                <div className="dest-overlay">
                  <h4>{state.name}</h4>
                  <span style={{ fontSize: '0.85rem', color: 'var(--primary-accent)' }}>Click to Predict Itinerary</span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ExploreIndia;
