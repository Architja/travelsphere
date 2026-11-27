import React, { useState, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { X, Search, MapPin, Check, Loader2 } from 'lucide-react';
import InteractiveMap from './InteractiveMap';
import { DESTINATIONS_CATALOG } from '../data/destinationsData';
import { formatINR } from '../services/travelPredictor';
import { reverseGeocode, searchMapLocation } from '../services/geocoding';
import './InteractiveMap.css';

const LocationMapModal = ({
  isOpen,
  onClose,
  onSelectLocation,
  fieldLabel = 'Destination',
}) => {
  const [mapView, setMapView] = useState({ center: [22.5, 45.0], zoom: 2 });
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isResolving, setIsResolving] = useState(false);
  const [picked, setPicked] = useState(null); // { name, lat, lng }

  const catalogMarkers = useMemo(
    () =>
      DESTINATIONS_CATALOG.filter((d) => typeof d.lat === 'number' && typeof d.lng === 'number').map((d) => {
        const estStart = d.dailyPerPersonINR.comfort * d.idealDays[0] + d.flightBasePerPersonINR;
        return {
          id: d.id,
          name: d.name,
          subtitle: `${d.country} • Best: ${d.bestMonths.slice(0, 3).join(', ')}`,
          priceLabel: `From ${formatINR(estStart)}`,
          image: d.image,
          lat: d.lat,
          lng: d.lng,
          variant: 'gold',
          badge: '★',
          actionLabel: `Use ${d.name}`,
        };
      }),
    []
  );

  if (!isOpen) return null;

  const handleMapClick = async ({ lat, lng }) => {
    setPicked({ name: 'Resolving place name...', lat, lng });
    setIsResolving(true);
    const placeName = await reverseGeocode(lat, lng);
    setPicked({ name: placeName, lat, lng });
    setIsResolving(false);
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setIsSearching(true);
    const results = await searchMapLocation(searchQuery);
    setSearchResults(results);
    if (results.length > 0) {
      const first = results[0];
      setPicked({ name: first.name, lat: first.lat, lng: first.lng });
      setMapView({ center: [first.lat, first.lng], zoom: 8 });
    }
    setIsSearching(false);
  };

  const handleConfirm = () => {
    if (!picked || isResolving) return;
    onSelectLocation?.(picked.name);
    onClose?.();
  };

  return createPortal(
    <div className="map-modal-backdrop" onClick={onClose}>
      <div className="map-modal-card" onClick={(e) => e.stopPropagation()}>
        <div style={{ padding: '16px 20px', borderBottom: '1px solid rgba(255,255,255,0.1)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px' }}>
          <div>
            <h3 style={{ fontSize: '1.15rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <MapPin size={18} color="var(--primary-accent)" /> Select {fieldLabel} on Map
            </h3>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
              Click anywhere on the map, search a city, or click any gold star landmark pin.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            style={{ background: 'rgba(255,255,255,0.08)', border: 'none', color: 'white', width: '34px', height: '34px', borderRadius: '50%', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
            aria-label="Close map"
          >
            <X size={18} />
          </button>
        </div>

        <div style={{ padding: '12px 20px', borderBottom: '1px solid rgba(255,255,255,0.08)', display: 'flex', flexWrap: 'wrap', gap: '10px', alignItems: 'center', justifyContent: 'space-between' }}>
          <form onSubmit={handleSearch} style={{ display: 'flex', gap: '8px', flex: '1 1 280px' }}>
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: '8px', background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(255,255,255,0.14)', borderRadius: '8px', padding: '8px 12px' }}>
              <Search size={15} color="var(--primary-accent)" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search any city, island, or landmark..."
                style={{ background: 'transparent', border: 'none', color: 'white', outline: 'none', width: '100%', fontSize: '0.88rem' }}
              />
            </div>
            <button type="submit" className="btn-primary" style={{ padding: '8px 14px', fontSize: '0.84rem' }} disabled={isSearching}>
              {isSearching ? 'Searching...' : 'Find'}
            </button>
          </form>

          <div style={{ display: 'flex', gap: '6px' }}>
            <button
              type="button"
              className="chip-btn"
              style={{ cursor: 'pointer', padding: '6px 12px' }}
              onClick={() => setMapView({ center: [22.5, 79.0], zoom: 4 })}
            >
              Focus India
            </button>
            <button
              type="button"
              className="chip-btn"
              style={{ cursor: 'pointer', padding: '6px 12px' }}
              onClick={() => setMapView({ center: [25.0, 20.0], zoom: 2 })}
            >
              World View
            </button>
          </div>
        </div>

        {searchResults.length > 1 && (
          <div style={{ padding: '8px 20px', display: 'flex', gap: '8px', overflowX: 'auto', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
            {searchResults.map((res, idx) => (
              <button
                key={`${res.lat}-${idx}`}
                type="button"
                className="chip-btn"
                style={{ cursor: 'pointer', whiteSpace: 'nowrap' }}
                onClick={() => {
                  setPicked({ name: res.name, lat: res.lat, lng: res.lng });
                  setMapView({ center: [res.lat, res.lng], zoom: 9 });
                }}
              >
                {res.name}
              </button>
            ))}
          </div>
        )}

        <div style={{ padding: '14px 20px' }}>
          <InteractiveMap
            center={mapView.center}
            zoom={mapView.zoom}
            height="380px"
            markers={catalogMarkers}
            selectedCoords={picked ? { lat: picked.lat, lng: picked.lng } : null}
            onMapClick={handleMapClick}
            onMarkerSelect={(m) => {
              onSelectLocation?.(m.name);
              onClose?.();
            }}
          />
        </div>

        <div style={{ padding: '12px 20px 16px', borderTop: '1px solid rgba(255,255,255,0.08)', display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '12px' }}>
          <div style={{ fontSize: '0.88rem' }}>
            {picked ? (
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                {isResolving ? <Loader2 size={15} className="spin" /> : <MapPin size={15} color="#4ade80" />}
                <span>
                  Selected: <strong>{picked.name}</strong>{' '}
                  <span style={{ color: 'var(--text-secondary)', fontSize: '0.78rem' }}>
                    ({picked.lat.toFixed(2)}, {picked.lng.toFixed(2)})
                  </span>
                </span>
              </span>
            ) : (
              <span style={{ color: 'var(--text-secondary)' }}>Click anywhere on the map or pick a star marker to choose a location.</span>
            )}
          </div>

          <div style={{ display: 'flex', gap: '10px' }}>
            <button
              type="button"
              onClick={onClose}
              style={{ padding: '9px 16px', borderRadius: '8px', background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.14)', color: 'white', cursor: 'pointer', fontSize: '0.86rem' }}
            >
              Cancel
            </button>
            <button
              type="button"
              className="btn-primary"
              disabled={!picked || isResolving}
              onClick={handleConfirm}
              style={{ padding: '9px 18px', fontSize: '0.86rem', display: 'inline-flex', alignItems: 'center', gap: '6px', opacity: !picked || isResolving ? 0.5 : 1 }}
            >
              <Check size={15} /> Use This {fieldLabel}
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default LocationMapModal;
