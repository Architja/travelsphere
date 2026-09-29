import React, { useState } from 'react';
import { motion } from 'framer-motion';
import './Pages.css';
import goaImg from '../assets/images/dest_goa_1780759988587.png';
import kashmirImg from '../assets/images/dest_kashmir_1780760001882.png';
import baliImg from '../assets/images/dest_bali_1780760018322.png';
import dubaiImg from '../assets/images/dest_dubai_1780760041919.png';
import parisImg from '../assets/images/dest_paris_1780760055959.png';

const Destinations = () => {
  const [activeFilter, setActiveFilter] = useState('All');
  const filters = ['All', 'Beach', 'Mountain', 'City', 'Heritage', 'Adventure', 'Luxury'];

  const allDestinations = [
    { name: 'Bali', location: 'Indonesia', price: '₹60,000', duration: '5N - 6D', img: baliImg },
    { name: 'Switzerland', location: 'Europe', price: '₹1,20,000', duration: '4N - 5D', img: kashmirImg },
    { name: 'Paris', location: 'France', price: '₹1,10,000', duration: '5N - 6D', img: parisImg },
    { name: 'Dubai', location: 'UAE', price: '₹75,000', duration: '4N - 4D', img: dubaiImg },
    { name: 'Maldives', location: 'Oceania', price: '₹95,000', duration: '4N - 5D', img: baliImg },
    { name: 'Thailand', location: 'Asia', price: '₹55,000', duration: '6N - 7D', img: goaImg },
    { name: 'Singapore', location: 'Asia', price: '₹50,000', duration: '3N - 4D', img: dubaiImg },
    { name: 'New York', location: 'USA', price: '₹1,30,000', duration: '6N - 6D', img: parisImg },
  ];

  return (
    <div className="page-container">
      <div className="container">
        <div className="page-header">
          <h1 className="text-gradient" style={{ fontSize: '3rem' }}>Top Destinations</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Explore handpicked destinations loved by travelers worldwide.</p>
        </div>

        <div style={{ display: 'flex', gap: '12px', marginBottom: '40px', overflowX: 'auto', paddingBottom: '10px' }}>
          {filters.map(filter => (
            <button 
              key={filter}
              onClick={() => setActiveFilter(filter)}
              style={{
                padding: '8px 20px',
                borderRadius: '20px',
                background: activeFilter === filter ? 'rgba(255, 122, 89, 0.2)' : 'rgba(255,255,255,0.05)',
                border: `1px solid ${activeFilter === filter ? 'var(--primary-accent)' : 'transparent'}`,
                color: activeFilter === filter ? 'var(--primary-accent)' : 'var(--text-secondary)',
                cursor: 'pointer',
                whiteSpace: 'nowrap',
                transition: 'all 0.3s'
              }}
            >
              {filter}
            </button>
          ))}
        </div>

        <div className="destinations-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '24px' }}>
          {allDestinations.map((dest, i) => (
            <motion.div key={i} className="dest-card" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.05 }} style={{ height: '220px' }}>
              <img src={dest.img} alt={dest.name} />
              <div className="dest-overlay">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                  <div>
                    <h4 style={{ fontSize: '1.2rem', marginBottom: '4px' }}>{dest.name}</h4>
                    <span>{dest.location}</span>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ color: 'var(--primary-accent)', fontWeight: 'bold', fontSize: '0.9rem' }}>{dest.price}</div>
                    <span style={{ fontSize: '0.75rem' }}>{dest.duration}</span>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Destinations;
