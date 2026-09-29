import React from 'react';
import { motion } from 'framer-motion';
import { Compass, Wallet, Clock, Shield } from 'lucide-react';

const Features = () => {
  const features = [
    { icon: <Compass />, title: 'Hidden Gems', desc: 'AI finds places off the beaten path.' },
    { icon: <Wallet />, title: 'Smart Budgeting', desc: 'Optimized costs without sacrificing luxury.' },
    { icon: <Clock />, title: 'Time Saver', desc: 'Hours of planning reduced to seconds.' },
    { icon: <Shield />, title: 'Safe Travels', desc: 'Verified locations and secure bookings.' }
  ];

  return (
    <section className="container" style={{ padding: '80px 0' }}>
      <div style={{ display: 'flex', gap: '60px', alignItems: 'center', flexWrap: 'wrap' }}>
        <div style={{ flex: '1 1 400px' }}>
          <h2 style={{ fontSize: '2.5rem', marginBottom: '20px' }}>Why Choose <span className="text-gradient">AI Planning?</span></h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem', lineHeight: '1.6', marginBottom: '30px' }}>
            TravelSphere's engine analyzes millions of data points, reviews, and routes to craft an itinerary that fits you perfectly. No more generic tour packages.
          </p>
          <button className="btn-primary">Discover More</button>
        </div>
        <div style={{ flex: '1 1 500px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
          {features.map((f, i) => (
            <motion.div key={i} className="glass" initial={{ opacity: 0, scale: 0.9 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }} style={{ padding: '24px', borderRadius: '16px' }}>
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
