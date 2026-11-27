import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import ExploreIndia from './pages/ExploreIndia';
import AIPlanner from './pages/AIPlanner';
import Destinations from './pages/Destinations';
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
  const [routeStartRequest, setRouteStartRequest] = useState({ count: 0, coords: null });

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

  const handleGenerateTrip = async (overrideParams = null, redirectToPlanner = false, customDestCoords = null) => {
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
      const mergedPlan =
        customDestCoords && typeof customDestCoords.lat === 'number' && typeof customDestCoords.lng === 'number'
          ? { ...plan, lat: plan.lat ?? customDestCoords.lat, lng: plan.lng ?? customDestCoords.lng }
          : plan;
      setTripPlan(mergedPlan);
      setTripHistory((prev) => {
        const filtered = prev.filter(
          (item) => !(item.destination === mergedPlan.destination && item.days === mergedPlan.days && item.travelers === mergedPlan.travelers)
        );
        return [mergedPlan, ...filtered].slice(0, 5);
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

  const handleStartLiveRoute = async (destinationName, customCoords = null) => {
    const nextParams = {
      ...tripParams,
      destination: destinationName,
      budgetINR: tripParams.budgetINR || '65000',
      travelers: tripParams.travelers || '2',
      days: tripParams.days || '5',
    };
    await handleGenerateTrip(nextParams, true, customCoords);
    setRouteStartRequest((prev) => ({ count: prev.count + 1, coords: customCoords || null }));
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
              onStartLiveRoute={handleStartLiveRoute}
            />
          }
        />
        <Route
          path="/explore-india"
          element={<ExploreIndia onQuickPlan={handleQuickPlanDestination} />}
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
              onStartLiveRoute={handleStartLiveRoute}
              routeStartRequest={routeStartRequest}
            />
          }
        />
        <Route
          path="/destinations"
          element={
            <Destinations
              onQuickPlan={handleQuickPlanDestination}
              onStartLiveRoute={handleStartLiveRoute}
            />
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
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
