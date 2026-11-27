import React from 'react';
import { motion } from 'framer-motion';
import { Compass, Wallet, Clock, Shield } from 'lucide-react';

const FEATURES = [
  { icon: <Compass />, title: 'Smart Match Scoring', desc: 'Scores destinations across budget, seasonality, duration, and interests.' },
  { icon: <Wallet />, title: 'Cost Prediction', desc: 'Itemized flight, hotel, dining, and activity estimates before you book.' },
  { icon: <Clock />, title: 'Live Gemini AI', desc: 'Generates custom day-by-day plans for any city worldwide with instant fallback.' },
  { icon: <Shield />, title: 'Zero Dead-Ends', desc: 'Reliable predictions even offline or without an API key configured.' },
];

const Features = ({ onStartPlanning }) => {
  return (
    <section className="container" style={{ padding: '80px 0' }}>
      <div style={{ display: 'flex', gap: '60px', alignItems: 'center', flexWrap: 'wrap' }}>
        <div style={{ flex: '1 1 400px' }}>
          <h2 style={{ fontSize: '2.5rem', marginBottom: '20px' }}>Why Choose <span className="text-gradient">AI Planning?</span></h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem', lineHeight: '1.6', marginBottom: '30px' }}>
            TravelSphere combines multi-factor destination & budget scoring with live Google Gemini AI generation to craft realistic, customized itineraries in seconds.
          </p>
          <button type="button" className="btn-primary" onClick={onStartPlanning}>
            Try AI Predictor
          </button>
        </div>
        <div style={{ flex: '1 1 500px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
          {FEATURES.map((f, i) => (
            <motion.div
              key={f.title}
              className="glass"
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              style={{ padding: '24px', borderRadius: '16px' }}
            >
              <div style={{ color: 'var(--primary-accent)', marginBottom: '16px' }}>{f.icon}</div>
              <h4 style={{ fontSize: '1.1rem', marginBottom: '8px' }}>{f.title}</h4>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Features;
