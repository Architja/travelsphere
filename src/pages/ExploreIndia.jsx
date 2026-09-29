import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, MapPin } from 'lucide-react';
import './Pages.css';
import goaImg from '../assets/images/dest_goa_1780759988587.png';
import kashmirImg from '../assets/images/dest_kashmir_1780760001882.png';

const ExploreIndia = () => {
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
            <p>From the Himalayas to the beaches, explore the diversity of India.</p>
            <button className="btn-primary" style={{ marginTop: '16px' }}>Plan Your India Trip</button>
          </div>
        </div>

        <div style={{ marginBottom: '60px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '24px' }}>
            <h2 style={{ fontSize: '1.8rem' }}>Popular States</h2>
            <a href="#" style={{ color: 'var(--primary-accent)', display: 'flex', alignItems: 'center' }}>View All <ArrowRight size={16} /></a>
          </div>
          <div className="destinations-grid">
            {['Kerala', 'Rajasthan', 'Himachal Pradesh', 'Goa', 'Uttarakhand'].map((state, i) => (
              <motion.div key={i} className="dest-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}>
                <img src={i % 2 === 0 ? kashmirImg : goaImg} alt={state} />
                <div className="dest-overlay">
                  <h4>{state}</h4>
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>State</span>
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
