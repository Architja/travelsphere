import React from 'react';
import { motion } from 'framer-motion';
import { Star } from 'lucide-react';

const Testimonials = () => {
  const reviews = [
    { name: 'Sarah Jenkins', role: 'Adventure Traveler', text: 'TravelSphere planned my entire journey across Rajasthan and Kerala. I saved hours of research and found hidden spots I never would have known about.' },
    { name: 'David Chen', role: 'Business & Leisure', text: 'The budget optimization is incredible. I stayed in 5-star hotels for the price of 3-star because of the AI recommendations.' }
  ];

  return (
    <section className="container" style={{ padding: '80px 0 120px 0' }}>
      <h2 style={{ fontSize: '2.5rem', textAlign: 'center', marginBottom: '50px' }}>What <span className="text-gradient">Travelers Say</span></h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '40px' }}>
        {reviews.map((rev, i) => (
          <motion.div key={i} className="glass" initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.2 }} style={{ padding: '40px', borderRadius: '24px' }}>
            <div style={{ display: 'flex', gap: '4px', color: 'var(--glow-accent)', marginBottom: '20px' }}>
              {[...Array(5)].map((_, idx) => <Star key={idx} size={18} fill="currentColor" />)}
            </div>
            <p style={{ fontSize: '1.1rem', fontStyle: 'italic', color: 'var(--text-secondary)', marginBottom: '24px', lineHeight: '1.6' }}>"{rev.text}"</p>
            <div>
              <h4 style={{ fontSize: '1.1rem' }}>{rev.name}</h4>
              <span style={{ fontSize: '0.9rem', color: 'var(--primary-accent)' }}>{rev.role}</span>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
};

export default Testimonials;
