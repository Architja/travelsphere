import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Search, Sparkles } from 'lucide-react';
import { DESTINATIONS_CATALOG } from '../data/destinationsData';
import { formatINR } from '../services/travelPredictor';
import './Pages.css';

const Destinations = ({ onQuickPlan }) => {
  const [activeFilter, setActiveFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const filters = ['All', 'Beach', 'Mountain', 'City', 'Heritage', 'Adventure', 'Luxury', 'Wellness', 'Food'];

  const filteredDestinations = DESTINATIONS_CATALOG.filter((dest) => {
    const matchesCategory =
      activeFilter === 'All' ||
      dest.categories.some((cat) => cat.toLowerCase() === activeFilter.toLowerCase());
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      dest.name.toLowerCase().includes(q) ||
      dest.country.toLowerCase().includes(q) ||
      dest.tagline.toLowerCase().includes(q);
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="page-container">
      <div className="container">
        <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <h1 className="text-gradient" style={{ fontSize: '3rem' }}>Top Destinations</h1>
            <p style={{ color: 'var(--text-secondary)' }}>Filter by travel vibe or click any destination to predict its cost & itinerary.</p>
          </div>
          <div className="glass" style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 16px', minWidth: '250px' }}>
            <Search size={16} color="var(--primary-accent)" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search destinations..."
              style={{ background: 'transparent', border: 'none', color: 'white', outline: 'none', width: '100%' }}
            />
          </div>
        </div>

        <div style={{ display: 'flex', gap: '10px', marginBottom: '36px', overflowX: 'auto', paddingBottom: '8px' }}>
          {filters.map((filter) => (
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

        {filteredDestinations.length === 0 ? (
          <div className="glass" style={{ padding: '48px', textAlign: 'center' }}>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '16px' }}>
              No catalog destinations matched "{searchQuery}" under {activeFilter}.
            </p>
            <button
              type="button"
              className="btn-primary"
              onClick={() => onQuickPlan?.(searchQuery || '')}
            >
              Predict Custom Trip with AI
            </button>
          </div>
        ) : (
          <div className="destinations-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '24px' }}>
            {filteredDestinations.map((dest, i) => {
              const sampleCost = dest.dailyPerPersonINR.comfort * dest.idealDays[0] + dest.flightBasePerPersonINR;
              return (
                <motion.div
                  key={dest.id}
                  className="dest-card"
                  initial={{ opacity: 0, scale: 0.94 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.04 }}
                  style={{ height: '260px' }}
                  onClick={() => onQuickPlan?.(dest.name)}
                >
                  <img src={dest.image} alt={dest.name} />
                  <div className="dest-overlay">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: '8px' }}>
                      <div>
                        <h4 style={{ fontSize: '1.15rem', marginBottom: '4px' }}>{dest.name}</h4>
                        <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>{dest.country}</span>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ color: 'var(--primary-accent)', fontWeight: 'bold', fontSize: '0.9rem' }}>
                          From {formatINR(sampleCost)}
                        </div>
                        <span style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.8)', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                          <Sparkles size={11} /> Predict Trip
                        </span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default Destinations;
