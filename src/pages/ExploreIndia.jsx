import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { DESTINATIONS_CATALOG } from '../data/destinationsData';
import { formatINR } from '../services/travelPredictor';
import kashmirImg from '../assets/images/dest_kashmir_1780760001882.png';
import './Pages.css';

const INDIA_DESTINATIONS = DESTINATIONS_CATALOG.filter((d) => d.region === 'India');
const INDIA_FILTERS = ['All', 'Mountain', 'Beach', 'Heritage', 'Adventure', 'Wellness', 'Food'];

const ExploreIndia = ({ onQuickPlan }) => {
  const [activeFilter, setActiveFilter] = useState('All');

  const filtered = INDIA_DESTINATIONS.filter(
    (dest) =>
      activeFilter === 'All' ||
      dest.categories.some((c) => c.toLowerCase() === activeFilter.toLowerCase())
  );

  return (
    <div className="page-container">
      <div className="container">
        <div className="page-header">
          <h1 className="text-gradient" style={{ fontSize: '3rem' }}>Explore India</h1>
          <p style={{ color: 'var(--text-secondary)' }}>
            Discover {INDIA_DESTINATIONS.length} iconic Indian regions — click any destination to predict your budget & itinerary.
          </p>
        </div>

        <div className="page-hero-banner glass">
          <img src={kashmirImg} alt="Incredible India" className="banner-bg" />
          <div className="banner-content">
            <h2>Incredible India Awaits</h2>
            <p>From Himalayan passes and living root bridges to coral islands and royal palaces.</p>
            <Link to="/ai-planner" className="btn-primary" style={{ marginTop: '16px', display: 'inline-block' }}>
              Predict Your India Trip
            </Link>
          </div>
        </div>

        <div style={{ marginBottom: '60px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
            <h2 style={{ fontSize: '1.8rem' }}>India Destinations ({filtered.length})</h2>
            <Link to="/destinations" style={{ color: 'var(--primary-accent)', display: 'flex', alignItems: 'center', gap: '4px' }}>
              View All World & India <ArrowRight size={16} />
            </Link>
          </div>

          <div style={{ display: 'flex', gap: '10px', marginBottom: '28px', overflowX: 'auto', paddingBottom: '8px' }}>
            {INDIA_FILTERS.map((filter) => (
              <button
                key={filter}
                type="button"
                onClick={() => setActiveFilter(filter)}
                style={{
                  padding: '8px 18px',
                  borderRadius: '20px',
                  background: activeFilter === filter ? 'rgba(255, 122, 89, 0.22)' : 'rgba(255,255,255,0.05)',
                  border: `1px solid ${activeFilter === filter ? 'var(--primary-accent)' : 'rgba(255,255,255,0.08)'}`,
                  color: activeFilter === filter ? 'var(--primary-accent)' : 'var(--text-secondary)',
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                  transition: 'all 0.2s',
                }}
              >
                {filter}
              </button>
            ))}
          </div>

          <div className="destinations-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '22px' }}>
            {filtered.map((dest, i) => {
              const estStart = dest.dailyPerPersonINR.comfort * dest.idealDays[0] + dest.flightBasePerPersonINR;
              return (
                <motion.div
                  key={dest.id}
                  className="dest-card"
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.04 }}
                  style={{ height: '260px' }}
                  onClick={() => onQuickPlan?.(dest.name)}
                >
                  <img src={dest.image} alt={dest.name} />
                  <div className="dest-overlay">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: '8px' }}>
                      <div>
                        <h4 style={{ fontSize: '1.1rem', marginBottom: '4px' }}>{dest.name}</h4>
                        <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                          Best: {dest.bestMonths.slice(0, 3).join(', ')}
                        </span>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ color: 'var(--primary-accent)', fontWeight: 'bold', fontSize: '0.88rem' }}>
                          From {formatINR(estStart)}
                        </div>
                        <span style={{ fontSize: '0.74rem', color: 'rgba(255,255,255,0.8)', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                          <Sparkles size={11} /> Predict
                        </span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ExploreIndia;
