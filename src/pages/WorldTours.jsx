import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Globe, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { DESTINATIONS_CATALOG } from '../data/destinationsData';
import { formatINR } from '../services/travelPredictor';
import './Pages.css';

const WORLD_DESTINATIONS = DESTINATIONS_CATALOG.filter((d) => d.region === 'International');
const WORLD_FILTERS = ['All', 'Beach', 'City', 'Heritage', 'Mountain', 'Adventure', 'Luxury', 'Food'];

const WorldTours = ({ onQuickPlan }) => {
  const [activeFilter, setActiveFilter] = useState('All');

  const filtered = WORLD_DESTINATIONS.filter(
    (dest) =>
      activeFilter === 'All' ||
      dest.categories.some((c) => c.toLowerCase() === activeFilter.toLowerCase())
  );

  return (
    <div className="page-container">
      <div className="container">
        <div className="page-header">
          <h1 className="text-gradient" style={{ fontSize: '3rem' }}>World Tours</h1>
          <p style={{ color: 'var(--text-secondary)' }}>
            Explore {WORLD_DESTINATIONS.length} global destinations and instantly predict flights, hotels, budgets & day-by-day plans.
          </p>
        </div>

        <div style={{ marginBottom: '60px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
            <h2 style={{ fontSize: '1.8rem' }}>Global Destinations ({filtered.length})</h2>
            <Link to="/destinations" style={{ color: 'var(--primary-accent)', display: 'flex', alignItems: 'center', gap: '4px' }}>
              View All World & India <ArrowRight size={16} />
            </Link>
          </div>

          <div style={{ display: 'flex', gap: '10px', marginBottom: '28px', overflowX: 'auto', paddingBottom: '8px' }}>
            {WORLD_FILTERS.map((filter) => (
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
                          {dest.country} • {dest.bestMonths.slice(0, 3).join(', ')}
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
