import React, { useState } from 'react';
import { Search, Sparkles, Compass, MapPin } from 'lucide-react';
import LocationMapModal from './LocationMapModal';
import './TripPlanner.css';

const TripPlanner = ({
  params,
  onChange,
  onGenerate,
  isGenerating,
  onStartLiveRoute = null,
  compact = false,
}) => {
  const [validationError, setValidationError] = useState('');
  const [mapPickerField, setMapPickerField] = useState(null); // 'destination' | 'origin' | null

  const safeParams = params || {
    destination: '',
    origin: '',
    budgetINR: '',
    travelers: '',
    days: '',
    style: '',
    month: '',
    interests: '',
  };

  const updateField = (field, value) => {
    if (validationError) setValidationError('');
    onChange?.({ ...safeParams, [field]: value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const budgetVal = Number(String(safeParams.budgetINR).replace(/[^\d.]/g, ''));
    const travelersVal = Number(safeParams.travelers);
    const daysVal = Number(safeParams.days);

    if (!budgetVal || budgetVal <= 0) {
      setValidationError('Please enter your trip budget in ₹ INR.');
      return;
    }
    if (!travelersVal || travelersVal <= 0) {
      setValidationError('Please enter the number of travelers.');
      return;
    }
    if (!daysVal || daysVal <= 0) {
      setValidationError('Please enter how many days you plan to travel.');
      return;
    }

    setValidationError('');
    onGenerate?.(safeParams);
  };

  const isAutoPredict = !safeParams.destination || !safeParams.destination.trim();

  return (
    <>
      <form className="trip-planner glass" onSubmit={handleSubmit}>
        <div className="planner-fields">
          <div className="field">
            <label>Where do you want to go? (Optional — leave blank to predict)</label>
            <div className="planner-input-group">
              <Search size={16} color="var(--primary-accent)" />
              <input
                type="text"
                value={safeParams.destination}
                onChange={(e) => updateField('destination', e.target.value)}
                placeholder="Type any Indian city or pick on map..."
              />
              {safeParams.destination && (
                <button
                  type="button"
                  onClick={() => updateField('destination', '')}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: 'var(--text-secondary)',
                    cursor: 'pointer',
                    fontSize: '0.75rem',
                  }}
                  title="Clear destination"
                >
                  Clear
                </button>
              )}
              <button
                type="button"
                className="map-pick-btn"
                onClick={() => setMapPickerField('destination')}
                title="Select destination on interactive map"
              >
                <MapPin size={13} /> Map
              </button>
            </div>
          </div>

          <div className="field-row-2">
            <div className="field">
              <label>Budget (₹ INR)</label>
              <input
                type="number"
                min="1000"
                step="500"
                value={safeParams.budgetINR}
                onChange={(e) => updateField('budgetINR', e.target.value)}
                placeholder="e.g. 75000"
              />
            </div>
            <div className="field">
              <label>Travelers</label>
              <input
                type="number"
                min="1"
                max="20"
                value={safeParams.travelers}
                onChange={(e) => updateField('travelers', e.target.value)}
                placeholder="e.g. 2"
              />
            </div>
          </div>

          <div className="field-row-2">
            <div className="field">
              <label>Duration (Days)</label>
              <input
                type="number"
                min="1"
                max="30"
                value={safeParams.days}
                onChange={(e) => updateField('days', e.target.value)}
                placeholder="e.g. 5"
              />
            </div>
            <div className="field">
              <label>Departure City</label>
              <div className="planner-input-group" style={{ padding: '8px 10px' }}>
                <input
                  type="text"
                  value={safeParams.origin}
                  onChange={(e) => updateField('origin', e.target.value)}
                  placeholder="e.g. Mumbai"
                />
                <button
                  type="button"
                  className="map-pick-btn"
                  onClick={() => setMapPickerField('origin')}
                  title="Select departure city on map"
                  style={{ padding: '4px 7px' }}
                >
                  <MapPin size={12} />
                </button>
              </div>
            </div>
          </div>

          {!compact && (
            <>
              <div className="field-row-2">
                <div className="field">
                  <label>Travel Month</label>
                  <input
                    type="text"
                    value={safeParams.month}
                    onChange={(e) => updateField('month', e.target.value)}
                    placeholder="e.g. December"
                  />
                </div>
                <div className="field">
                  <label>Travel Style</label>
                  <input
                    type="text"
                    value={safeParams.style}
                    onChange={(e) => updateField('style', e.target.value)}
                    placeholder="Budget, Comfort, or Luxury"
                  />
                </div>
              </div>

              <div className="field">
                <label>Trip Interests & Preferences</label>
                <input
                  type="text"
                  value={Array.isArray(safeParams.interests) ? safeParams.interests.join(', ') : safeParams.interests}
                  onChange={(e) => updateField('interests', e.target.value)}
                  placeholder="e.g. beaches, adventure, museums, local food"
                />
              </div>
            </>
          )}

          {validationError && (
            <div style={{ fontSize: '0.82rem', color: '#f87171', padding: '8px 10px', borderRadius: '8px', background: 'rgba(248, 113, 113, 0.12)', border: '1px solid rgba(248, 113, 113, 0.3)' }}>
              {validationError}
            </div>
          )}

          <button type="submit" className="btn-primary generate-btn" disabled={isGenerating}>
            {isGenerating ? (
              <>Generating Prediction...</>
            ) : isAutoPredict ? (
              <>
                <Compass size={18} /> Predict Best Trip
              </>
            ) : (
              <>
                <Sparkles size={18} /> Generate AI Trip
              </>
            )}
          </button>
        </div>
      </form>

      <LocationMapModal
        isOpen={Boolean(mapPickerField)}
        fieldLabel={mapPickerField === 'origin' ? 'Departure City' : 'Destination'}
        onClose={() => setMapPickerField(null)}
        onStartLiveRoute={mapPickerField === 'destination' ? onStartLiveRoute : null}
        onSelectLocation={(placeName) => {
          if (mapPickerField) {
            updateField(mapPickerField, placeName);
          }
        }}
      />
    </>
  );
};

export default TripPlanner;
