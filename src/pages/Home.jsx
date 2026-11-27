import React from 'react';
import { useNavigate } from 'react-router-dom';
import Hero from '../components/Hero';
import PopularTrips from '../components/PopularTrips';
import HowItWorks from '../components/HowItWorks';
import Features from '../components/Features';
import TopDestinations from '../components/TopDestinations';
import Testimonials from '../components/Testimonials';
import { formatINR } from '../services/travelPredictor';

const Home = ({
  tripParams,
  onParamsChange,
  onGenerate,
  isGenerating,
  tripPlan,
  onQuickPlan,
  onStartLiveRoute,
}) => {
  const navigate = useNavigate();

  return (
    <>
      <Hero
        tripParams={tripParams}
        onParamsChange={onParamsChange}
        onGenerate={onGenerate}
        isGenerating={isGenerating}
        onStartLiveRoute={onStartLiveRoute}
      />

      {tripPlan && (
        <div className="container glass" style={{ margin: '40px auto', padding: '24px', textAlign: 'center', borderColor: 'var(--glow-accent)' }}>
          <h2 className="text-gradient" style={{ marginBottom: '10px' }}>
            Predicted Trip: {tripPlan.destination}, {tripPlan.country} ({tripPlan.matchScore}% Match)
          </h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '16px' }}>
            {tripPlan.days} Days • Est. {formatINR(tripPlan.costPrediction.estimatedTotalINR)} • {tripPlan.costPrediction.budgetStatus}
          </p>
          <button type="button" className="btn-primary" onClick={() => navigate('/ai-planner')}>
            View Full Prediction & Itinerary
          </button>
        </div>
      )}

      <PopularTrips onQuickPlan={onQuickPlan} />
      <HowItWorks />
      <Features onStartPlanning={() => navigate('/ai-planner')} />
      <TopDestinations onQuickPlan={onQuickPlan} />
      <Testimonials />
    </>
  );
};

export default Home;
