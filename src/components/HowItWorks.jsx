import React from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Map, PlaneTakeoff } from 'lucide-react';

const HowItWorks = () => {
  const steps = [
    { icon: <Sparkles size={24} />, title: 'Tell AI Your Dream', desc: 'Share your budget, preferences, and timeline with our advanced AI.' },
    { icon: <Map size={24} />, title: 'Get Smart Itinerary', desc: 'Receive a highly optimized, day-by-day plan instantly.' },
    { icon: <PlaneTakeoff size={24} />, title: 'Book & Travel', desc: 'Confirm your bookings in one click and start packing.' }
  ];

  return (
    <section className="container" style={{ padding: '80px 0' }}>
      <div className="glass" style={{ padding: '60px', textAlign: 'center', borderRadius: '24px' }}>
        <h2 style={{ fontSize: '2.5rem', marginBottom: '40px' }}>How <span className="text-gradient">TravelSphere</span> Works</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '40px' }}>
          {steps.map((step, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.2 }} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: 'rgba(255, 122, 89, 0.1)', color: 'var(--primary-accent)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '20px', border: '1px solid rgba(255, 122, 89, 0.2)' }}>
                {step.icon}
              </div>
              <h3 style={{ fontSize: '1.2rem', marginBottom: '12px' }}>{step.title}</h3>
              <p style={{ color: 'var(--text-secondary)', lineHeight: '1.6' }}>{step.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
