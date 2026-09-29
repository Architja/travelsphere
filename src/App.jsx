import React, { useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import ExploreIndia from './pages/ExploreIndia';
import WorldTours from './pages/WorldTours';
import AIPlanner from './pages/AIPlanner';
import Destinations from './pages/Destinations';
import Contact from './pages/Contact';

function App() {
  const [isGenerating, setIsGenerating] = useState(false);
  const [tripReady, setTripReady] = useState(false);

  const handleGenerateTrip = () => {
    setIsGenerating(true);
    setTimeout(() => {
      setIsGenerating(false);
      setTripReady(true);
    }, 3000);
  };

  return (
    <BrowserRouter>
      <div className="app-container">
        <Navbar />
        <Routes>
          <Route path="/" element={<Home onGenerate={handleGenerateTrip} isGenerating={isGenerating} tripReady={tripReady} />} />
          <Route path="/explore-india" element={<ExploreIndia />} />
          <Route path="/world-tours" element={<WorldTours />} />
          <Route path="/ai-planner" element={<AIPlanner />} />
          <Route path="/destinations" element={<Destinations />} />
          <Route path="/contact" element={<Contact />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;
