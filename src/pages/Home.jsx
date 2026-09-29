import React from 'react';
import Hero from '../components/Hero';
import PopularTrips from '../components/PopularTrips';
import HowItWorks from '../components/HowItWorks';
import Features from '../components/Features';
import TopDestinations from '../components/TopDestinations';
import Testimonials from '../components/Testimonials';

const Home = ({ onGenerate, isGenerating, tripReady }) => {
  return (
    <>
      <Hero 
        onGenerate={onGenerate} 
        isGenerating={isGenerating} 
      />
      
      {tripReady && (
        <div className="container glass" style={{ margin: '40px auto', padding: '24px', textAlign: 'center', borderColor: 'var(--glow-accent)' }}>
          <h2 className="text-gradient" style={{ marginBottom: '12px' }}>Your AI Trip is Ready!</h2>
          <p style={{ color: 'var(--text-secondary)' }}>We've crafted the perfect itinerary based on your preferences. Check the AI Planner tab to explore.</p>
        </div>
      )}

      <PopularTrips />
      <HowItWorks />
      <Features />
      <TopDestinations />
      <Testimonials />
    </>
  );
};

export default Home;
