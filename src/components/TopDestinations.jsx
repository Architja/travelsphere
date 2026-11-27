import React from 'react';
import { motion } from 'framer-motion';
import parisImg from '../assets/images/dest_paris_1780760055959.png';
import dubaiImg from '../assets/images/dest_dubai_1780760041919.png';

const TopDestinations = ({ onQuickPlan }) => {
  return (
    <section className="container" style={{ padding: '80px 0' }}>
      <div style={{ textAlign: 'center', marginBottom: '50px' }}>
        <h2 style={{ fontSize: '2.5rem', marginBottom: '12px' }}>Top <span className="text-gradient">Global Destinations</span></h2>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '24px' }}>
        <motion.div
          className="glass"
          style={{ height: '400px', borderRadius: '24px', position: 'relative', overflow: 'hidden', cursor: 'pointer' }}
          initial={{ opacity: 0, x: -20 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          onClick={() => onQuickPlan?.('Paris')}
        >
          <img src={parisImg} alt="Paris" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, background: 'linear-gradient(to top, rgba(0,0,0,0.9), transparent)', padding: '30px' }}>
            <h3 style={{ fontSize: '2rem', marginBottom: '8px' }}>Paris, France</h3>
            <p style={{ color: 'rgba(255,255,255,0.8)' }}>The city of lights and love — click to predict trip.</p>
          </div>
        </motion.div>
        <motion.div
          className="glass"
          style={{ height: '400px', borderRadius: '24px', position: 'relative', overflow: 'hidden', cursor: 'pointer' }}
          initial={{ opacity: 0, x: 20 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          onClick={() => onQuickPlan?.('Dubai')}
        >
          <img src={dubaiImg} alt="Dubai" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, background: 'linear-gradient(to top, rgba(0,0,0,0.9), transparent)', padding: '30px' }}>
            <h3 style={{ fontSize: '1.5rem', marginBottom: '8px' }}>Dubai, UAE</h3>
            <p style={{ color: 'rgba(255,255,255,0.8)' }}>Luxury and futuristic architecture — click to predict trip.</p>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default TopDestinations;
