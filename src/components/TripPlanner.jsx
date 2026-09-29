import React, { useState } from 'react';
import { MapPin, Search } from 'lucide-react';
import './TripPlanner.css';

const TripPlanner = ({ onGenerate, isGenerating }) => {
  return (
    <div className="trip-planner glass">
      <div className="planner-fields">
        <div className="field">
          <label>Where do you want to go?</label>
          <div className="input-group">
            <Search size={16} />
            <input type="text" placeholder="Search destinations..." />
          </div>
        </div>
        <div className="field-row">
          <div className="field">
            <label>Budget</label>
            <input type="text" placeholder="Enter amount" />
          </div>
          <div className="field">
            <label>Travelers</label>
            <select><option>1</option><option>2</option><option>3+</option></select>
          </div>
          <div className="field">
            <label>Duration</label>
            <select><option>3 Days</option><option>7 Days</option></select>
          </div>
        </div>
        <button className="btn-primary generate-btn" onClick={onGenerate} disabled={isGenerating}>
          {isGenerating ? 'Generating...' : 'Generate AI Trip'}
        </button>
      </div>
    </div>
  );
};

export default TripPlanner;
