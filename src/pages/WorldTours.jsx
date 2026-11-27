import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Globe } from 'lucide-react';
import { Link } from 'react-router-dom';
import './Pages.css';
import baliImg from '../assets/images/dest_bali_1780760018322.png';
import dubaiImg from '../assets/images/dest_dubai_1780760041919.png';
import parisImg from '../assets/images/dest_paris_1780760055959.png';
import kashmirImg from '../assets/images/dest_kashmir_1780760001882.png';

const WORLD_DESTINATIONS = [
  { name: 'Switzerland', img: kashmirImg, price: 'From ₹1,20,000' },
  { name: 'Bali', img: baliImg, price: 'From ₹60,000' },
  { name: 'Dubai', img: dubaiImg, price: 'From ₹55,000' },
  { name: 'Paris', img: parisImg, price: 'From ₹1,10,000' },
  { name: 'Singapore', img: dubaiImg, price: 'From ₹58,000' },
  { name: 'Thailand', img: baliImg, price: 'From ₹48,000' },
];

const WorldTours = ({ onQuickPlan }) => {
  return (
    <div className="page-container">
      <div className="container">
        <div className="page-header">
          <h1 className="text-gradient" style={{ fontSize: '3rem' }}>World Tours</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Discover global favorites and instantly predict costs, flights & itineraries.</p>
        </div>

        <div style={{ marginBottom: '60px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
            <h2 style={{ fontSize: '1.8rem' }}>Popular Destinations</h2>
            <Link to="/destinations" style={{ color: 'var(--primary-accent)', display: 'flex', alignItems: 'center', gap: '4px' }}>
              View All <ArrowRight size={16} />
            </Link>
          </div>
          <div className="destinations-grid">
            {WORLD_DESTINATIONS.map((dest, i) => (
              <motion.div
                key={dest.name}
                className="dest-card"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.08 }}
                onClick={() => onQuickPlan?.(dest.name)}
              >
                <img src={dest.img} alt={dest.name} />
                <div className="dest-overlay">
                  <h4>{dest.name}</h4>
                  <span style={{ color: 'var(--primary-accent)', fontWeight: 'bold', fontSize: '0.88rem' }}>{dest.price}</span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        <div className="page-hero-banner glass" style={{ height: '160px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 48px' }}>
          <div style={{ zIndex: 2 }}>
            <h2 style={{ fontSize: '1.8rem', marginBottom: '8px' }}>Let AI Predict Your Dream Trip</h2>
            <p style={{ color: 'var(--text-secondary)' }}>Share your budget, days and interests—our predictor builds the optimal plan.</p>
          </div>
          <Link to="/ai-planner" className="btn-primary" style={{ zIndex: 2, display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
            Plan Now <Globe size={18} />
          </Link>
          <div style={{ position: 'absolute', right: '0', top: '0', bottom: '0', width: '300px', background: 'radial-gradient(circle, rgba(255, 122, 89, 0.4) 0%, transparent 70%)', zIndex: 1 }}></div>
        </div>
      </div>
    </div>
  );
};

export default WorldTours;
