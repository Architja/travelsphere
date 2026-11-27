import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Search, Sparkles, MapPin, LayoutGrid, Navigation } from 'lucide-react';
import { DESTINATIONS_CATALOG } from '../data/destinationsData';
import { formatINR } from '../services/travelPredictor';
import { reverseGeocode } from '../services/geocoding';
import InteractiveMap from '../components/InteractiveMap';
import './Pages.css';

const Destinations = ({ onQuickPlan, onStartLiveRoute }) => {
  const [activeFilter, setActiveFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState('grid');
  const [customPin, setCustomPin] = useState(null);
  const filters = ['All', 'Beach', 'Mountain', 'City', 'Heritage', 'Adventure', 'Luxury', 'Wellness', 'Food'];

  const filteredDestinations = useMemo(
    () =>
      DESTINATIONS_CATALOG.filter((dest) => {
        const matchesCategory =
          activeFilter === 'All' ||
          dest.categories.some((cat) => cat.toLowerCase() === activeFilter.toLowerCase());
        const q = searchQuery.trim().toLowerCase();
        const matchesSearch =
          !q ||
          dest.name.toLowerCase().includes(q) ||
          dest.country.toLowerCase().includes(q) ||
          dest.tagline.toLowerCase().includes(q);
        return matchesCategory && matchesSearch;
      }),
    [activeFilter, searchQuery]
  );

  const mapMarkers = useMemo(
    () =>
      filteredDestinations.map((dest) => {
        const sampleCost = dest.dailyPerPersonINR.comfort * dest.idealDays[0] + dest.flightBasePerPersonINR;
        return {
          id: dest.id,
          name: dest.name,
          subtitle: `${dest.country} • ${dest.categories.slice(0, 3).join(', ')}`,
          priceLabel: `From ${formatINR(sampleCost)}`,
          image: dest.image,
          lat: dest.lat,
          lng: dest.lng,
          variant: 'gold',
          badge: '★',
          actionLabel: 'Select & Start Live Route',
        };
      }),
    [filteredDestinations]
  );

  const handleMapClick = async ({ lat, lng }) => {
    setCustomPin({ lat, lng, name: 'Finding location...', resolving: true });
    const placeName = await reverseGeocode(lat, lng);
    setCustomPin({ lat, lng, name: placeName, resolving: false });
  };

  return (
    <div className="page-container">
      <div className="container">
        <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <h1 className="text-gradient" style={{ fontSize: '3rem' }}>Top India Destinations</h1>
            <p style={{ color: 'var(--text-secondary)' }}>Filter by travel vibe, switch to the India Map to click any spot, or start a live GPS route.</p>
          </div>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
            <div className="glass" style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 16px', minWidth: '240px' }}>
              <Search size={16} color="var(--primary-accent)" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search destinations..."
                style={{ background: 'transparent', border: 'none', color: 'white', outline: 'none', width: '100%' }}
              />
            </div>
            <div className="glass" style={{ display: 'flex', padding: '4px', borderRadius: '12px', gap: '4px' }}>
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                style={{
                  padding: '7px 12px',
                  borderRadius: '8px',
                  border: 'none',
                  cursor: 'pointer',
                  fontSize: '0.82rem',
                  fontWeight: 600,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px',
                  background: viewMode === 'grid' ? 'var(--primary-accent)' : 'transparent',
                  color: 'white',
                }}
              >
                <LayoutGrid size={14} /> Grid
              </button>
              <button
                type="button"
                onClick={() => setViewMode('map')}
                style={{
                  padding: '7px 12px',
                  borderRadius: '8px',
                  border: 'none',
                  cursor: 'pointer',
                  fontSize: '0.82rem',
                  fontWeight: 600,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px',
                  background: viewMode === 'map' ? 'var(--primary-accent)' : 'transparent',
                  color: 'white',
                }}
              >
                <MapPin size={14} /> Map
              </button>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '10px', marginBottom: '28px', overflowX: 'auto', paddingBottom: '8px' }}>
          {filters.map((filter) => (
            <button
              key={filter}
              type="button"
              onClick={() => setActiveFilter(filter)}
              style={{
                padding: '8px 18px',
                borderRadius: '20px',
                background: activeFilter === filter ? 'rgba(255, 122, 89, 0.22)' : 'rgba(255,255,255,0.05)',
                border: `1px solid ${activeFilter === filter ? 'var(--primary-accent)' : 'rgba(255,255,255,0.08)'}`,
                color: activeFilter === filter ? 'var(--primary-accent)' : 'var(--text-secondary)',
                cursor: 'pointer',
                whiteSpace: 'nowrap',
                transition: 'all 0.2s',
              }}
            >
              {filter}
            </button>
          ))}
        </div>

        {viewMode === 'map' ? (
          <div className="glass" style={{ padding: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '14px' }}>
              <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                Click any star pin or click <strong>anywhere on the India map</strong> to select a spot and start a live route from your phone.
              </p>
              {customPin && (
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="btn-primary"
                    disabled={customPin.resolving}
                    onClick={() => onQuickPlan?.(customPin.name)}
                    style={{ padding: '8px 14px', fontSize: '0.84rem' }}
                  >
                    {customPin.resolving ? 'Detecting location...' : `Predict Trip: ${customPin.name}`}
                  </button>
                  {onStartLiveRoute && (
                    <button
                      type="button"
                      disabled={customPin.resolving}
                      onClick={() => onStartLiveRoute(customPin.name, { lat: customPin.lat, lng: customPin.lng })}
                      style={{
                        padding: '8px 14px',
                        borderRadius: '8px',
                        border: '1px solid rgba(59, 130, 246, 0.55)',
                        background: 'rgba(59, 130, 246, 0.22)',
                        color: '#93c5fd',
                        cursor: customPin.resolving ? 'not-allowed' : 'pointer',
                        fontSize: '0.84rem',
                        fontWeight: 600,
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                      }}
                    >
                      <Navigation size={14} /> Start Live Route
                    </button>
                  )}
                </div>
              )}
            </div>
            <InteractiveMap
              center={[22.35, 79.0]}
              zoom={5}
              height="520px"
              indiaOnly
              markers={mapMarkers}
              selectedCoords={customPin ? { lat: customPin.lat, lng: customPin.lng } : null}
              onMapClick={handleMapClick}
              onMarkerSelect={(m) => {
                if (onStartLiveRoute) {
                  onStartLiveRoute(m.name, { lat: m.lat, lng: m.lng });
                } else {
                  onQuickPlan?.(m.name);
                }
              }}
            />
          </div>
        ) : filteredDestinations.length === 0 ? (
          <div className="glass" style={{ padding: '48px', textAlign: 'center' }}>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '16px' }}>
              No catalog destinations matched "{searchQuery}" under {activeFilter}.
            </p>
            <button
              type="button"
              className="btn-primary"
              onClick={() => onQuickPlan?.(searchQuery || '')}
            >
              Predict Custom Trip
            </button>
          </div>
        ) : (
          <div className="destinations-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '24px' }}>
            {filteredDestinations.map((dest, i) => {
              const sampleCost = dest.dailyPerPersonINR.comfort * dest.idealDays[0] + dest.flightBasePerPersonINR;
              return (
                <motion.div
                  key={dest.id}
                  className="dest-card"
                  initial={{ opacity: 0, scale: 0.94 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.04 }}
                  style={{ height: '260px' }}
                  onClick={() => onQuickPlan?.(dest.name)}
                >
                  <img src={dest.image} alt={dest.name} />
                  <div className="dest-overlay">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: '8px' }}>
                      <div>
                        <h4 style={{ fontSize: '1.15rem', marginBottom: '4px' }}>{dest.name}</h4>
                        <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>{dest.country}</span>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ color: 'var(--primary-accent)', fontWeight: 'bold', fontSize: '0.9rem' }}>
                          From {formatINR(sampleCost)}
                        </div>
                        <span style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.8)', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                          <Sparkles size={11} /> Predict Trip
                        </span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default Destinations;
