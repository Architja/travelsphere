import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, useNavigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import ExploreIndia from './pages/ExploreIndia';
import WorldTours from './pages/WorldTours';
import AIPlanner from './pages/AIPlanner';
import Destinations from './pages/Destinations';
import Contact from './pages/Contact';
import { generateTripPrediction } from './services/travelPredictor';

const STORAGE_KEY_API = 'travelsphere_gemini_api_key';

function AppRoutes() {
  const navigate = useNavigate();

  const [tripParams, setTripParams] = useState({
    destination: '',
    origin: '',
    budgetINR: '',
    travelers: '',
    days: '',
    style: '',
    month: '',
    interests: '',
  });

  const [geminiApiKey, setGeminiApiKey] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_KEY_API) || '';
    } catch {
      return '';
    }
  });

  const [isGenerating, setIsGenerating] = useState(false);
  const [tripPlan, setTripPlan] = useState(null);
  const [tripHistory, setTripHistory] = useState([]);

  const handleSaveApiKey = (key) => {
    setGeminiApiKey(key);
    try {
      if (key) {
        localStorage.setItem(STORAGE_KEY_API, key);
      } else {
        localStorage.removeItem(STORAGE_KEY_API);
      }
    } catch {
      // Ignore storage failures in restricted contexts
    }
  };

  const handleGenerateTrip = async (overrideParams = null, redirectToPlanner = false) => {
    const activeParams = overrideParams || tripParams;
    if (overrideParams) {
      setTripParams(overrideParams);
    }
    if (redirectToPlanner) {
      navigate('/ai-planner');
    }

    setIsGenerating(true);
    try {
      const plan = await generateTripPrediction(activeParams, geminiApiKey);
      setTripPlan(plan);
      setTripHistory((prev) => {
        const filtered = prev.filter(
          (item) => !(item.destination === plan.destination && item.days === plan.days && item.travelers === plan.travelers)
        );
        return [plan, ...filtered].slice(0, 5);
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleQuickPlanDestination = (destinationName) => {
    const nextParams = {
      ...tripParams,
      destination: destinationName,
      budgetINR: tripParams.budgetINR || '65000',
      travelers: tripParams.travelers || '2',
      days: tripParams.days || '5',
    };
    handleGenerateTrip(nextParams, true);
  };

  return (
    <div className="app-container">
      <Navbar />
      <Routes>
        <Route
          path="/"
          element={
            <Home
              tripParams={tripParams}
              onParamsChange={setTripParams}
              onGenerate={(p) => handleGenerateTrip(p, true)}
              isGenerating={isGenerating}
              tripPlan={tripPlan}
              onQuickPlan={handleQuickPlanDestination}
            />
          }
        />
        <Route
          path="/explore-india"
          element={<ExploreIndia onQuickPlan={handleQuickPlanDestination} />}
        />
        <Route
          path="/world-tours"
          element={<WorldTours onQuickPlan={handleQuickPlanDestination} />}
        />
        <Route
          path="/ai-planner"
          element={
            <AIPlanner
              tripParams={tripParams}
              onParamsChange={setTripParams}
              onGenerate={(p) => handleGenerateTrip(p, false)}
              isGenerating={isGenerating}
              tripPlan={tripPlan}
              geminiApiKey={geminiApiKey}
              onSaveApiKey={handleSaveApiKey}
              tripHistory={tripHistory}
              onSelectHistory={(item) => setTripPlan(item)}
            />
          }
        />
        <Route
          path="/destinations"
          element={<Destinations onQuickPlan={handleQuickPlanDestination} />}
        />
        <Route path="/contact" element={<Contact />} />
      </Routes>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}

export default App;
