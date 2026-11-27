import React from 'react';
import { motion } from 'framer-motion';
import { MapPin, Calendar, Star } from 'lucide-react';
import kashmirImg from '../assets/images/dest_kashmir_1780760001882.png';
import goaImg from '../assets/images/dest_goa_1780759988587.png';
import baliImg from '../assets/images/dest_bali_1780760018322.png';

const TRIPS = [
  { title: 'Kashmir Paradise', target: 'Kashmir', location: 'India', days: '5 Days', price: '₹45,000', rating: 4.9, img: kashmirImg },
  { title: 'Goa Beaches', target: 'Goa', location: 'India', days: '4 Days', price: '₹25,000', rating: 4.7, img: goaImg },
  { title: 'Bali Escape', target: 'Bali', location: 'Indonesia', days: '7 Days', price: '₹75,000', rating: 4.8, img: baliImg },
];

const PopularTrips = ({ onQuickPlan }) => {
  return (
    <section className="container" style={{ padding: '80px 0' }}>
      <div style={{ textAlign: 'center', marginBottom: '40px' }}>
        <h2 style={{ fontSize: '2.5rem', marginBottom: '12px' }}>Trending <span className="text-gradient">Journeys</span></h2>
        <p style={{ color: 'var(--text-secondary)' }}>Click any curated journey to predict its customized itinerary and budget.</p>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '30px' }}>
        {TRIPS.map((trip) => (
          <motion.div
            key={trip.title}
            className="glass"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            style={{ borderRadius: '16px', overflow: 'hidden', cursor: 'pointer' }}
            onClick={() => onQuickPlan?.(trip.target)}
          >
            <div style={{ height: '200px', position: 'relative' }}>
              <img src={trip.img} alt={trip.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              <div style={{ position: 'absolute', top: '12px', right: '12px', background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)', padding: '4px 8px', borderRadius: '12px', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.85rem' }}>
                <Star size={14} color="var(--glow-accent)" fill="var(--glow-accent)" /> {trip.rating}
              </div>
            </div>
            <div style={{ padding: '24px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                <h3 style={{ fontSize: '1.2rem' }}>{trip.title}</h3>
                <span style={{ color: 'var(--primary-accent)', fontWeight: 'bold' }}>{trip.price}</span>
              </div>
              <div style={{ display: 'flex', gap: '16px', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><MapPin size={14} /> {trip.location}</span>
                <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><Calendar size={14} /> {trip.days}</span>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
};

export default PopularTrips;
