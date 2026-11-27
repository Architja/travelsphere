import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Sparkles,
  MapPin,
  Loader2,
  CheckCircle2,
  KeyRound,
  Wallet,
  Building2,
  Plane,
  Map as MapIcon,
  Calendar,
  Users,
  CloudSun,
  TrendingUp,
  Download,
  ExternalLink,
  Copy,
  History,
  Info,
  Navigation,
} from 'lucide-react';
import TripPlanner from '../components/TripPlanner';
import LiveRouteNavigator from '../components/LiveRouteNavigator';
import { formatINR } from '../services/travelPredictor';
import './Pages.css';

const TABS = [
  { id: 'itinerary', label: 'Itinerary', icon: Calendar },
  { id: 'budget', label: 'Budget Breakdown', icon: Wallet },
  { id: 'hotels', label: 'Hotels', icon: Building2 },
  { id: 'flights', label: 'Flights', icon: Plane },
  { id: 'map', label: 'Map & Live Route', icon: MapIcon },
];

const AIPlanner = ({
  tripParams,
  onParamsChange,
  onGenerate,
  isGenerating,
  tripPlan,
  geminiApiKey,
  onSaveApiKey,
  tripHistory,
  onSelectHistory,
  onStartLiveRoute,
  routeStartRequest,
}) => {
  const [tabState, setTabState] = useState({
    tab: 'itinerary',
    dismissedReqCount: 0,
    autoToken: '',
    btnSeq: 0,
  });
  const [keyInput, setKeyInput] = useState(geminiApiKey || '');
  const [showKeyPanel, setShowKeyPanel] = useState(false);
  const [copied, setCopied] = useState(false);

  const reqCount = routeStartRequest?.count || 0;
  const activeTab = reqCount > tabState.dismissedReqCount ? 'map' : tabState.tab;
  const autoRouteSignal =
    reqCount > tabState.dismissedReqCount ? `req-${reqCount}` : tabState.autoToken;

  const handleSaveKey = (e) => {
    e.preventDefault();
    onSaveApiKey(keyInput.trim());
    setShowKeyPanel(false);
  };

  const handleClearKey = () => {
    setKeyInput('');
    onSaveApiKey('');
  };

  const handleDownloadPlan = () => {
    if (!tripPlan) return;
    const lines = [
      `TRAVELSPHERE — TRIP PREDICTION & ITINERARY`,
      `================================================`,
      `Destination: ${tripPlan.destination}, ${tripPlan.country}`,
      `Engine: ${tripPlan.modelLabel}`,
      `Match Score: ${tripPlan.matchScore}% (${tripPlan.matchReason})`,
      `Trip Specs: ${tripPlan.days} Days | ${tripPlan.travelers} Traveler(s) | Style: ${tripPlan.style} | Month: ${tripPlan.month}`,
      `Target Budget: ${formatINR(tripPlan.targetBudgetINR)}`,
      `Predicted Total Cost: ${formatINR(tripPlan.costPrediction.estimatedTotalINR)} (${tripPlan.costPrediction.budgetStatus})`,
      `Per Person Cost: ${formatINR(tripPlan.costPrediction.perPersonINR)}`,
      `Cost Tip: ${tripPlan.costPrediction.savingTip}`,
      ``,
      `DAY-BY-DAY ITINERARY`,
      `--------------------`,
      ...tripPlan.itinerary.map(
        (d) =>
          `${d.day}: ${d.title}\n  Morning: ${d.morning}\n  Afternoon: ${d.afternoon}\n  Evening: ${d.evening}\n  Dining: ${d.dining}\n  Est. Day Spend: ${formatINR(d.estimatedDayCostINR)}`
      ),
      ``,
      `BUDGET BREAKDOWN`,
      `----------------`,
      ...tripPlan.costPrediction.breakdown.map(
        (b) => `- ${b.category}: ${formatINR(b.amountINR)} (${b.percentage}%) — ${b.note}`
      ),
    ];

    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `TravelSphere_${tripPlan.destination.replace(/\s+/g, '_')}_Plan.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCopySummary = async () => {
    if (!tripPlan) return;
    const summary = `${tripPlan.destination}, ${tripPlan.country} (${tripPlan.days}D / ${tripPlan.travelers} travelers) — Match: ${tripPlan.matchScore}%, Predicted Total: ${formatINR(tripPlan.costPrediction.estimatedTotalINR)}.\n` +
      tripPlan.itinerary.map((d) => `${d.day}: ${d.title} (${d.morning}; ${d.afternoon})`).join('\n');
    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard may be blocked in insecure context
    }
  };

  const statusTone =
    tripPlan?.costPrediction?.budgetStatus === 'Within Budget' ||
    tripPlan?.costPrediction?.budgetStatus === 'Budget Matched'
      ? 'good'
      : tripPlan?.costPrediction?.budgetStatus === 'Tight Fit' ||
          tripPlan?.costPrediction?.budgetStatus === 'Tight Budget Plan'
        ? 'warn'
        : 'alert';

  const hasEnvKey = Boolean(import.meta.env.VITE_GEMINI_API_KEY);
  const hasActiveKey = Boolean(geminiApiKey || hasEnvKey);

  return (
    <div className="page-container">
      <div className="container">
        <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <h1 className="text-gradient" style={{ fontSize: '3rem' }}>AI Trip Predictor & Planner</h1>
            <p style={{ color: 'var(--text-secondary)' }}>
              Enter your preferences—or leave destination blank to auto-predict your best-fit trip with live Gemini AI or our smart local prediction engine.
            </p>
          </div>
          <button
            type="button"
            className="glass"
            onClick={() => setShowKeyPanel((v) => !v)}
            style={{
              padding: '10px 16px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              color: hasActiveKey ? '#4ade80' : 'var(--secondary-accent)',
              cursor: 'pointer',
              fontSize: '0.85rem',
              fontWeight: 600,
            }}
          >
            <KeyRound size={16} />
            {hasActiveKey ? 'Gemini AI Key Active' : 'Connect Gemini API Key'}
          </button>
        </div>

        {showKeyPanel && (
          <motion.form
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            onSubmit={handleSaveKey}
            className="glass"
            style={{ padding: '20px', marginBottom: '24px', display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'center', justifyContent: 'space-between' }}
          >
            <div style={{ flex: '1 1 320px' }}>
              <div style={{ fontWeight: 600, marginBottom: '4px', fontSize: '0.95rem' }}>
                Google Gemini API Key (Stored only in your browser)
              </div>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.82rem' }}>
                Paste a Gemini API key from Google AI Studio for real-time LLM itineraries & predictions. Without a key, TravelSphere uses its built-in Smart Local Prediction Engine automatically.
              </p>
            </div>
            <div style={{ display: 'flex', gap: '10px', flex: '1 1 300px', alignItems: 'center' }}>
              <input
                type="password"
                value={keyInput}
                onChange={(e) => setKeyInput(e.target.value)}
                placeholder="AIza..."
                style={{
                  flex: 1,
                  background: 'rgba(0,0,0,0.4)',
                  border: '1px solid rgba(255,255,255,0.16)',
                  borderRadius: '8px',
                  padding: '10px 12px',
                  color: 'white',
                  outline: 'none',
                }}
              />
              <button type="submit" className="btn-primary" style={{ padding: '10px 16px' }}>
                Save Key
              </button>
              {geminiApiKey && (
                <button
                  type="button"
                  onClick={handleClearKey}
                  style={{
                    padding: '10px 12px',
                    borderRadius: '8px',
                    background: 'rgba(255,255,255,0.08)',
                    border: '1px solid rgba(255,255,255,0.14)',
                    color: 'white',
                    cursor: 'pointer',
                  }}
                >
                  Clear
                </button>
              )}
            </div>
          </motion.form>
        )}

        <div className="planner-grid">
          <div className="planner-sidebar">
            <h3 style={{ fontSize: '1.15rem' }}>Your Preferences</h3>
            <TripPlanner
              params={tripParams}
              onChange={onParamsChange}
              onGenerate={onGenerate}
              isGenerating={isGenerating}
              onStartLiveRoute={onStartLiveRoute}
            />

            <div className="glass" style={{ padding: '16px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Sparkles size={16} color="var(--primary-accent)" />
                <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                  {hasActiveKey ? 'Gemini 3.8 Flash' : 'Local Predictor'}
                </span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <CheckCircle2 size={16} color="var(--primary-accent)" />
                <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>Auto-Fallback Ready</span>
              </div>
            </div>

            {tripHistory && tripHistory.length > 0 && (
              <div className="glass" style={{ padding: '16px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px', fontSize: '0.9rem', fontWeight: 600 }}>
                  <History size={16} color="var(--primary-accent)" /> Recent Predictions
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {tripHistory.map((item, idx) => (
                    <button
                      key={`${item.destination}-${idx}`}
                      type="button"
                      onClick={() => onSelectHistory(item)}
                      style={{
                        textAlign: 'left',
                        background: 'rgba(255,255,255,0.04)',
                        border: '1px solid rgba(255,255,255,0.08)',
                        borderRadius: '10px',
                        padding: '10px 12px',
                        color: 'white',
                        cursor: 'pointer',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                      }}
                    >
                      <div>
                        <div style={{ fontSize: '0.86rem', fontWeight: 600 }}>{item.destination}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                          {item.days}D • {item.travelers} pax • {item.matchScore}% match
                        </div>
                      </div>
                      <span style={{ fontSize: '0.8rem', color: 'var(--primary-accent)', fontWeight: 600 }}>
                        {formatINR(item.costPrediction.estimatedTotalINR)}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="planner-main">
            {isGenerating ? (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '520px', padding: '40px', textAlign: 'center' }}>
                <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}>
                  <Loader2 size={48} color="var(--primary-accent)" />
                </motion.div>
                <h3 style={{ marginTop: '20px' }}>
                  {hasActiveKey ? 'Generating Live Gemini AI Prediction...' : 'Running Smart Travel Prediction Model...'}
                </h3>
                <p style={{ color: 'var(--text-secondary)', marginTop: '8px', maxWidth: '420px' }}>
                  Scoring destination compatibility, estimating flight & hotel costs for {tripParams.travelers || 2} traveler(s), and planning {tripParams.days || 5} custom days.
                </p>
              </div>
            ) : tripPlan ? (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <div className="itinerary-header">
                  <img src={tripPlan.image} alt={tripPlan.destination} />
                  <div className="itinerary-header-overlay">
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '12px' }}>
                      <span className="status-pill ai">
                        <Sparkles size={13} /> {tripPlan.modelLabel}
                      </span>
                      <span className="status-pill good">
                        <TrendingUp size={13} /> {tripPlan.matchScore}% Predicted Match
                      </span>
                      <span className={`status-pill ${statusTone}`}>
                        <Wallet size={13} /> {tripPlan.costPrediction.budgetStatus}
                      </span>
                    </div>

                    <h2 style={{ fontSize: '2.1rem', margin: '0 0 6px' }}>
                      {tripPlan.destination}, {tripPlan.country}
                    </h2>
                    <p style={{ color: 'rgba(255,255,255,0.85)', fontSize: '0.95rem', marginBottom: '14px' }}>
                      {tripPlan.tagline}
                    </p>

                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', alignItems: 'center', justifyContent: 'space-between' }}>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', fontSize: '0.86rem' }}>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                          <Calendar size={14} color="var(--primary-accent)" /> {tripPlan.days} Days
                        </span>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                          <Users size={14} color="var(--primary-accent)" /> {tripPlan.travelers} Traveler(s)
                        </span>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '5px', color: 'var(--secondary-accent)', fontWeight: 600 }}>
                          Planned Total: {formatINR(tripPlan.costPrediction.estimatedTotalINR)} ({formatINR(tripPlan.costPrediction.perPersonINR)}/person)
                        </span>
                      </div>

                      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                        <button
                          type="button"
                          onClick={() =>
                            setTabState((prev) => {
                              const nextBtn = prev.btnSeq + 1;
                              return {
                                tab: 'map',
                                dismissedReqCount: reqCount,
                                autoToken: `btn-${nextBtn}`,
                                btnSeq: nextBtn,
                              };
                            })
                          }
                          style={{
                            padding: '7px 12px',
                            borderRadius: '8px',
                            background: 'linear-gradient(135deg, rgba(255,122,89,0.9), rgba(255,94,98,0.9))',
                            border: '1px solid rgba(255,122,89,0.65)',
                            color: 'white',
                            cursor: 'pointer',
                            fontSize: '0.8rem',
                            fontWeight: 600,
                            display: 'flex',
                            alignItems: 'center',
                            gap: '5px',
                          }}
                        >
                          <Navigation size={13} /> Live Route
                        </button>
                        <button
                          type="button"
                          onClick={handleCopySummary}
                          style={{
                            padding: '7px 12px',
                            borderRadius: '8px',
                            background: 'rgba(255,255,255,0.12)',
                            border: '1px solid rgba(255,255,255,0.2)',
                            color: 'white',
                            cursor: 'pointer',
                            fontSize: '0.8rem',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '5px',
                          }}
                        >
                          <Copy size={13} /> {copied ? 'Copied!' : 'Copy'}
                        </button>
                        <button
                          type="button"
                          onClick={handleDownloadPlan}
                          style={{
                            padding: '7px 12px',
                            borderRadius: '8px',
                            background: 'rgba(255,122,89,0.22)',
                            border: '1px solid rgba(255,122,89,0.45)',
                            color: 'white',
                            cursor: 'pointer',
                            fontSize: '0.8rem',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '5px',
                          }}
                        >
                          <Download size={13} /> Export
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {tripPlan.fallbackReason && (
                  <div style={{ padding: '12px 24px', background: 'rgba(251, 191, 36, 0.1)', borderBottom: '1px solid rgba(251, 191, 36, 0.25)', display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.84rem', color: '#fde68a' }}>
                    <Info size={16} /> {tripPlan.fallbackReason}
                  </div>
                )}

                <div style={{ padding: '16px 28px', background: 'rgba(255,255,255,0.02)', borderBottom: '1px solid rgba(255,255,255,0.06)', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '14px' }}>
                  <div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', textTransform: 'uppercase', marginBottom: '4px' }}>Why Predicted</div>
                    <div style={{ fontSize: '0.88rem' }}>{tripPlan.matchReason}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', textTransform: 'uppercase', marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '5px' }}>
                      <CloudSun size={13} color="var(--secondary-accent)" /> Seasonality ({tripPlan.month})
                    </div>
                    <div style={{ fontSize: '0.88rem' }}>{tripPlan.weatherSummary} Best: {tripPlan.bestTimeToVisit}.</div>
                  </div>
                </div>

                <div className="planner-tabs" role="tablist">
                  {TABS.map((tab) => {
                    const Icon = tab.icon;
                    const isActive = activeTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        onClick={() =>
                          setTabState((prev) => ({
                            ...prev,
                            tab: tab.id,
                            dismissedReqCount: reqCount,
                            autoToken: '',
                          }))
                        }
                        className={`planner-tab-btn ${isActive ? 'active' : ''}`}
                      >
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                          <Icon size={15} /> {tab.label}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="tab-panel">
                  {activeTab === 'itinerary' && (
                    <div className="timeline">
                      {tripPlan.itinerary.map((item, i) => (
                        <div key={i} className="timeline-item">
                          <div className="timeline-dot"></div>
                          <div className="timeline-content">
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                              <span style={{ color: 'var(--primary-accent)', fontSize: '0.82rem', fontWeight: 'bold' }}>{item.day}</span>
                              {typeof item.estimatedDayCostINR === 'number' && (
                                <span style={{ fontSize: '0.78rem', color: 'var(--secondary-accent)' }}>
                                  Est. Day Spend: {formatINR(item.estimatedDayCostINR)}
                                </span>
                              )}
                            </div>
                            <h4 style={{ margin: '4px 0 10px', fontSize: '1.08rem' }}>{item.title}</h4>
                            <div style={{ display: 'grid', gap: '6px', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                              <div><strong style={{ color: 'white' }}>Morning:</strong> {item.morning}</div>
                              <div><strong style={{ color: 'white' }}>Afternoon:</strong> {item.afternoon}</div>
                              <div><strong style={{ color: 'white' }}>Evening:</strong> {item.evening}</div>
                              <div><strong style={{ color: 'var(--secondary-accent)' }}>Dining:</strong> {item.dining}</div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {activeTab === 'budget' && (
                    <div className="cards-stack">
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '14px' }}>
                        <div className="info-card">
                          <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Your Target Budget</div>
                          <div style={{ fontSize: '1.5rem', fontWeight: 700, marginTop: '4px' }}>{formatINR(tripPlan.targetBudgetINR)}</div>
                        </div>
                        <div className="info-card highlight">
                          <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Predicted Total Cost</div>
                          <div style={{ fontSize: '1.5rem', fontWeight: 700, marginTop: '4px', color: 'var(--primary-accent)' }}>
                            {formatINR(tripPlan.costPrediction.estimatedTotalINR)}
                          </div>
                        </div>
                        <div className="info-card">
                          <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Per Person Estimate</div>
                          <div style={{ fontSize: '1.5rem', fontWeight: 700, marginTop: '4px' }}>{formatINR(tripPlan.costPrediction.perPersonINR)}</div>
                        </div>
                      </div>

                      <div className="info-card" style={{ borderLeft: '4px solid var(--primary-accent)' }}>
                        <strong style={{ color: 'var(--secondary-accent)', fontSize: '0.9rem' }}>Smart Budget Optimization Tip:</strong>
                        <p style={{ marginTop: '4px', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                          {tripPlan.costPrediction.savingTip}
                        </p>
                      </div>

                      {tripPlan.costPrediction.breakdown.map((b, idx) => (
                        <div key={idx} className="info-card">
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px' }}>
                            <div>
                              <div style={{ fontWeight: 600 }}>{b.category}</div>
                              <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>{b.note}</div>
                            </div>
                            <div style={{ textAlign: 'right' }}>
                              <div style={{ fontWeight: 700, color: 'var(--primary-accent)' }}>{formatINR(b.amountINR)}</div>
                              <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>{b.percentage}%</div>
                            </div>
                          </div>
                          <div className="budget-bar-track">
                            <div className="budget-bar-fill" style={{ width: `${Math.min(100, b.percentage)}%` }} />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {activeTab === 'hotels' && (
                    <div className="cards-stack">
                      {tripPlan.hotels.map((hotel, idx) => (
                        <div key={idx} className={`info-card ${hotel.recommended ? 'highlight' : ''}`}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px' }}>
                            <div>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                                <h4 style={{ fontSize: '1.08rem' }}>{hotel.name}</h4>
                                <span className="status-pill ai">{hotel.tier}</span>
                                {hotel.recommended && <span className="status-pill good">Recommended Match</span>}
                              </div>
                              <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                                <MapPin size={13} style={{ display: 'inline', verticalAlign: 'middle' }} /> {hotel.area} • ⭐ {hotel.rating}
                              </div>
                              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '8px' }}>
                                {hotel.whyRecommended}
                              </p>
                              <div className="chip-row" style={{ marginTop: '10px' }}>
                                {(hotel.amenities || []).map((am, aIdx) => (
                                  <span key={aIdx} className="chip-btn" style={{ cursor: 'default' }}>
                                    {am}
                                  </span>
                                ))}
                              </div>
                            </div>
                            <div style={{ textAlign: 'right' }}>
                              <div style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--primary-accent)' }}>
                                {formatINR(hotel.pricePerNightINR)}<span style={{ fontSize: '0.78rem', fontWeight: 400, color: 'var(--text-secondary)' }}> / night</span>
                              </div>
                              <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                                {hotel.totalStayINR === 0 ? 'Day trip (0 nights)' : `Est. stay: ${formatINR(hotel.totalStayINR)}`}
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {activeTab === 'flights' && (
                    <div className="cards-stack">
                      {tripPlan.flights.map((f, idx) => (
                        <div key={idx} className="info-card">
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
                            <div>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <Plane size={16} color="var(--primary-accent)" />
                                <h4 style={{ fontSize: '1.05rem' }}>{f.airline}</h4>
                                <span className="chip-btn" style={{ cursor: 'default' }}>{f.stops}</span>
                              </div>
                              <div style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', marginTop: '6px' }}>
                                {f.route} • Est. Flight Time: {f.duration}
                              </div>
                              <div style={{ fontSize: '0.82rem', color: 'var(--secondary-accent)', marginTop: '6px' }}>
                                Tip: {f.bookingTip}
                              </div>
                            </div>
                            <div style={{ textAlign: 'right' }}>
                              <div style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--primary-accent)' }}>
                                {formatINR(f.estimatedRoundTripPerPersonINR)}<span style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}> / person</span>
                              </div>
                              <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '3px' }}>
                                Group total ({tripPlan.travelers}): {formatINR(f.totalForGroupINR)}
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {activeTab === 'map' && (
                    <div className="cards-stack">
                      <LiveRouteNavigator
                        destinationName={tripPlan.destination}
                        destinationCoords={
                          routeStartRequest?.coords ||
                          (typeof tripPlan.lat === 'number' && typeof tripPlan.lng === 'number'
                            ? { lat: tripPlan.lat, lng: tripPlan.lng }
                            : null)
                        }
                        spots={tripPlan.spots}
                        autoStartSignal={autoRouteSignal}
                      />

                      <div className="info-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
                        <div>
                          <h4 style={{ marginBottom: '4px' }}>Explore {tripPlan.destination} Spots</h4>
                          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                            Click any landmark below or open {tripPlan.destination} directly in Google Maps for turn-by-turn navigation.
                          </p>
                        </div>
                        <a
                          href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${tripPlan.destination}, ${tripPlan.country}`)}`}
                          target="_blank"
                          rel="noreferrer"
                          className="btn-primary"
                          style={{ padding: '10px 16px', fontSize: '0.85rem', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                        >
                          Open Region Map <ExternalLink size={14} />
                        </a>
                      </div>

                      {tripPlan.spots.map((spot, idx) => {
                        const mapQuery =
                          spot.lat && spot.lng
                            ? `${spot.lat},${spot.lng}`
                            : `${spot.name}, ${tripPlan.destination}`;
                        return (
                          <div key={idx} className="info-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
                            <div style={{ flex: '1 1 280px' }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                                <MapPin size={15} color="var(--primary-accent)" />
                                <h4>{spot.name}</h4>
                                <span className="chip-btn" style={{ cursor: 'default' }}>{spot.category}</span>
                                <span style={{ fontSize: '0.78rem', color: 'var(--secondary-accent)' }}>Best: {spot.bestTime}</span>
                              </div>
                              <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', marginTop: '6px' }}>{spot.note}</p>
                            </div>
                            <a
                              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapQuery)}`}
                              target="_blank"
                              rel="noreferrer"
                              style={{
                                padding: '8px 14px',
                                borderRadius: '8px',
                                background: 'rgba(255,255,255,0.07)',
                                border: '1px solid rgba(255,255,255,0.14)',
                                fontSize: '0.82rem',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '6px',
                              }}
                            >
                              Maps <ExternalLink size={13} />
                            </a>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {tripPlan.alternativePredictions && tripPlan.alternativePredictions.length > 0 && (
                  <div style={{ padding: '24px 28px', borderTop: '1px solid rgba(255,255,255,0.08)', background: 'rgba(255,255,255,0.02)' }}>
                    <h4 style={{ marginBottom: '12px', fontSize: '1rem' }}>Other High-Match Predicted Destinations</h4>
                    <div className="alt-grid">
                      {tripPlan.alternativePredictions.map((alt, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => {
                            const nextParams = { ...tripParams, destination: alt.name };
                            onParamsChange(nextParams);
                            onGenerate(nextParams);
                          }}
                          className="info-card"
                          style={{ textAlign: 'left', color: 'white', cursor: 'pointer' }}
                        >
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                            <strong>{alt.name}</strong>
                            <span style={{ color: '#4ade80', fontSize: '0.8rem', fontWeight: 600 }}>{alt.matchScore}%</span>
                          </div>
                          <div style={{ fontSize: '0.82rem', color: 'var(--primary-accent)', fontWeight: 600, marginBottom: '4px' }}>
                            Typical Est. {formatINR(alt.estimatedTotalINR)}
                          </div>
                          <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>{alt.reason}</div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </motion.div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '520px', padding: '40px', textAlign: 'center' }}>
                <Sparkles size={58} style={{ marginBottom: '20px', opacity: 0.45, color: 'var(--primary-accent)' }} />
                <h3>Your Predicted Itinerary Will Appear Here</h3>
                <p style={{ color: 'var(--text-secondary)', maxWidth: '420px', marginTop: '8px' }}>
                  Enter your trip details on the left (leave destination blank if you want AI to predict the best destination for your budget and preferences).
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AIPlanner;
