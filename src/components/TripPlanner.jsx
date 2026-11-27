import React from 'react';
import { Search, Sparkles, Compass } from 'lucide-react';
import './TripPlanner.css';

const QUICK_DESTINATIONS = ['Bali', 'Goa', 'Kashmir', 'Dubai', 'Paris', 'Switzerland'];
const INTEREST_OPTIONS = ['Beach', 'Mountain', 'Heritage', 'Adventure', 'City', 'Wellness', 'Food'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const TripPlanner = ({
  params,
  onChange,
  onGenerate,
  isGenerating,
  compact = false,
}) => {
  const safeParams = params || {
    destination: '',
    origin: 'New Delhi',
    budgetINR: '75000',
    travelers: 2,
    days: 5,
    style: 'comfort',
    month: 'Dec',
    interests: ['Beach', 'Adventure'],
  };

  const updateField = (field, value) => {
    onChange?.({ ...safeParams, [field]: value });
  };

  const toggleInterest = (tag) => {
    const current = Array.isArray(safeParams.interests) ? safeParams.interests : [];
    const next = current.includes(tag)
      ? current.filter((item) => item !== tag)
      : [...current, tag];
    updateField('interests', next);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onGenerate?.(safeParams);
  };

  const isAutoPredict = !safeParams.destination || !safeParams.destination.trim();

  return (
    <form className="trip-planner glass" onSubmit={handleSubmit}>
      <div className="planner-fields">
        <div className="field">
          <label>Where do you want to go? (Leave blank to auto-predict)</label>
          <div className="planner-input-group">
            <Search size={16} color="var(--primary-accent)" />
            <input
              type="text"
              value={safeParams.destination}
              onChange={(e) => updateField('destination', e.target.value)}
              placeholder="e.g. Bali, Goa, Paris, Tokyo — or leave blank"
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
                title="Clear to auto-predict best match"
              >
                Clear
              </button>
            )}
          </div>
          {!compact && (
            <div className="chip-row" style={{ marginTop: '8px' }}>
              <button
                type="button"
                className={`chip-btn ${isAutoPredict ? 'active' : ''}`}
                onClick={() => updateField('destination', '')}
              >
                ✨ Auto-Predict
              </button>
              {QUICK_DESTINATIONS.map((city) => (
                <button
                  key={city}
                  type="button"
                  className={`chip-btn ${safeParams.destination.toLowerCase() === city.toLowerCase() ? 'active' : ''}`}
                  onClick={() => updateField('destination', city)}
                >
                  {city}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="field-row">
          <div className="field">
            <label>Budget (₹ INR)</label>
            <input
              type="number"
              min="5000"
              step="1000"
              value={safeParams.budgetINR}
              onChange={(e) => updateField('budgetINR', e.target.value)}
              placeholder="75000"
            />
          </div>
          <div className="field">
            <label>Travelers</label>
            <select
              value={safeParams.travelers}
              onChange={(e) => updateField('travelers', Number(e.target.value))}
            >
              <option value={1}>1 Traveler</option>
              <option value={2}>2 Travelers</option>
              <option value={3}>3 Travelers</option>
              <option value={4}>4 Travelers</option>
              <option value={6}>6 Travelers</option>
            </select>
          </div>
          <div className="field">
            <label>Duration</label>
            <select
              value={safeParams.days}
              onChange={(e) => updateField('days', Number(e.target.value))}
            >
              <option value={3}>3 Days</option>
              <option value={5}>5 Days</option>
              <option value={7}>7 Days</option>
              <option value={10}>10 Days</option>
            </select>
          </div>
        </div>

        {!compact && (
          <>
            <div className="field-row-2">
              <div className="field">
                <label>Departure City</label>
                <input
                  type="text"
                  value={safeParams.origin}
                  onChange={(e) => updateField('origin', e.target.value)}
                  placeholder="New Delhi / Mumbai"
                />
              </div>
              <div className="field">
                <label>Travel Month</label>
                <select
                  value={safeParams.month}
                  onChange={(e) => updateField('month', e.target.value)}
                >
                  {MONTHS.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="field">
              <label>Travel Style</label>
              <div className="chip-row">
                {[
                  { id: 'budget', label: 'Budget Smart' },
                  { id: 'comfort', label: 'Comfort' },
                  { id: 'luxury', label: 'Luxury' },
                ].map((tier) => (
                  <button
                    key={tier.id}
                    type="button"
                    className={`chip-btn ${safeParams.style === tier.id ? 'active' : ''}`}
                    onClick={() => updateField('style', tier.id)}
                  >
                    {tier.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="field">
              <label>Trip Interests (improves prediction match)</label>
              <div className="chip-row">
                {INTEREST_OPTIONS.map((tag) => {
                  const active = (safeParams.interests || []).includes(tag);
                  return (
                    <button
                      key={tag}
                      type="button"
                      className={`chip-btn ${active ? 'active' : ''}`}
                      onClick={() => toggleInterest(tag)}
                    >
                      {tag}
                    </button>
                  );
                })}
              </div>
            </div>
          </>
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
  );
};

export default TripPlanner;
