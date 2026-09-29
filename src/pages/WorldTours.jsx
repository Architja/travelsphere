import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Globe } from 'lucide-react';
import './Pages.css';
import baliImg from '../assets/images/dest_bali_1780760018322.png';
import dubaiImg from '../assets/images/dest_dubai_1780760041919.png';
import parisImg from '../assets/images/dest_paris_1780760055959.png';

const WorldTours = () => {
  return (
    <div className="page-container">
      <div className="container">
        <div className="page-header">
          <h1 className="text-gradient" style={{ fontSize: '3rem' }}>World Tours</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Discover the most beautiful places around the globe.</p>
        </div>

        <div style={{ marginBottom: '60px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '24px' }}>
            <h2 style={{ fontSize: '1.8rem' }}>Popular Destinations</h2>
            <a href="#" style={{ color: 'var(--primary-accent)' }}>View All <ArrowRight size={16} /></a>
          </div>
          <div className="destinations-grid">
            {[
              { name: 'Switzerland', img: baliImg },
              { name: 'Bali', img: baliImg },
              { name: 'Dubai', img: dubaiImg },
              { name: 'Paris', img: parisImg },
              { name: 'Thailand', img: baliImg },
              { name: 'Singapore', img: dubaiImg }
            ].map((dest, i) => (
              <motion.div key={i} className="dest-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}>
                <img src={dest.img} alt={dest.name} />
                <div className="dest-overlay">
                  <h4>{dest.name}</h4>
                  <span style={{ color: 'var(--primary-accent)', fontWeight: 'bold' }}>From ₹50,000</span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        <div className="page-hero-banner glass" style={{ height: '150px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 60px' }}>
          <div style={{ zIndex: 2 }}>
            <h2 style={{ fontSize: '1.8rem', marginBottom: '8px' }}>Let AI Plan Your Dream Trip</h2>
            <p style={{ color: 'var(--text-secondary)' }}>Tell us your budget, days and preferences. Our AI will create the perfect itinerary for you.</p>
          </div>
          <button className="btn-primary" style={{ zIndex: 2, display: 'flex', alignItems: 'center' }}>Plan Now <Globe size={18} style={{ marginLeft: '8px' }} /></button>
          <div style={{ position: 'absolute', right: '0', top: '0', bottom: '0', width: '300px', background: 'radial-gradient(circle, rgba(255, 122, 89, 0.4) 0%, transparent 70%)', zIndex: 1 }}></div>
        </div>
      </div>
    </div>
  );
};

export default WorldTours;
