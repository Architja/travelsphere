import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, MapPin, Loader2, CheckCircle2 } from 'lucide-react';
import TripPlanner from '../components/TripPlanner';
import './Pages.css';
import baliImg from '../assets/images/dest_bali_1780760018322.png';

const AIPlanner = () => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [itineraryReady, setItineraryReady] = useState(false);

  const handleGenerate = () => {
    setIsGenerating(true);
    setItineraryReady(false);
    setTimeout(() => {
      setIsGenerating(false);
      setItineraryReady(true);
    }, 3000);
  };

  return (
    <div className="page-container">
      <div className="container">
        <div className="page-header">
          <h1 className="text-gradient" style={{ fontSize: '3rem' }}>AI Trip Planner</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Tell us your preferences and let AI create the perfect trip for you.</p>
        </div>

        <div className="planner-grid">
          <div className="planner-sidebar">
            <h3 style={{ fontSize: '1.2rem', marginBottom: '8px' }}>Your Preferences</h3>
            <TripPlanner onGenerate={handleGenerate} isGenerating={isGenerating} />
            <div className="glass" style={{ padding: '20px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Sparkles size={16} color="var(--primary-accent)" />
                <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Smart Itinerary</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <CheckCircle2 size={16} color="var(--primary-accent)" />
                <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Best Prices</span>
              </div>
            </div>
          </div>

          <div className="planner-main">
            {isGenerating ? (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', minHeight: '500px' }}>
                <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: "linear" }}>
                  <Loader2 size={48} color="var(--primary-accent)" />
                </motion.div>
                <h3 style={{ marginTop: '20px' }}>Analyzing preferences...</h3>
                <p style={{ color: 'var(--text-secondary)' }}>Creating your custom itinerary</p>
              </div>
            ) : itineraryReady ? (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <div className="itinerary-header">
                  <img src={baliImg} alt="Bali" />
                  <div className="itinerary-header-overlay">
                    <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '4px' }}>AI Generated Itinerary</span>
                    <h2 style={{ fontSize: '2rem', margin: 0 }}>Bali Luxury Escape</h2>
                    <div style={{ display: 'flex', gap: '16px', marginTop: '12px' }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.85rem' }}><MapPin size={14} /> 7 Days / 6 Nights</span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.85rem', color: 'var(--primary-accent)' }}>Estimated Cost: ₹76,500</span>
                    </div>
                  </div>
                </div>
                <div style={{ display: 'flex', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                  {['Itinerary', 'Budget Breakdown', 'Hotels', 'Flights', 'Map'].map((tab, i) => (
                    <button key={i} style={{ flex: 1, padding: '16px', background: 'none', border: 'none', color: i === 0 ? 'var(--primary-accent)' : 'var(--text-secondary)', borderBottom: i === 0 ? '2px solid var(--primary-accent)' : 'none', cursor: 'pointer', fontWeight: i === 0 ? '600' : '400' }}>
                      {tab}
                    </button>
                  ))}
                </div>
                <div className="timeline">
                  {[
                    { day: 'Day 1', title: 'Arrival in Bali', desc: 'Airport pickup, hotel check-in & relax' },
                    { day: 'Day 2', title: 'Ubud Exploration', desc: 'Ubud Temple, Rice Terraces & Waterfall' },
                    { day: 'Day 3', title: 'Nusa Penida Tour', desc: 'Island tour, Kelingking Beach' }
                  ].map((item, i) => (
                    <div key={i} className="timeline-item">
                      <div className="timeline-dot"></div>
                      <div className="timeline-content">
                        <span style={{ color: 'var(--primary-accent)', fontSize: '0.8rem', fontWeight: 'bold' }}>{item.day}</span>
                        <h4 style={{ margin: '4px 0 8px' }}>{item.title}</h4>
                        <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', margin: 0 }}>{item.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', minHeight: '500px', opacity: 0.5 }}>
                <Sparkles size={64} style={{ marginBottom: '24px', opacity: 0.2 }} />
                <h3>Your Itinerary Will Appear Here</h3>
                <p>Fill out the preferences on the left to get started.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AIPlanner;
