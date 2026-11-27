import React, { useState, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { X, Search, MapPin, Check, Loader2, LocateFixed, Navigation } from 'lucide-react';
import InteractiveMap from './InteractiveMap';
import { DESTINATIONS_CATALOG } from '../data/destinationsData';
import { formatINR } from '../services/travelPredictor';
import { reverseGeocode, searchMapLocation } from '../services/geocoding';
import { getCurrentPositionAsync } from '../services/routing';
import './InteractiveMap.css';

const LocationMapModal = ({
  isOpen,
  onClose,
  onSelectLocation,
  onStartLiveRoute = null,
  fieldLabel = 'Destination',
}) => {
  const [mapView, setMapView] = useState({ center: [22.35, 79.0], zoom: 5 });
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isResolving, setIsResolving] = useState(false);
  const [gpsError, setGpsError] = useState('');
  const [livePhoneCoords, setLivePhoneCoords] = useState(null);
  const [picked, setPicked] = useState(null);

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
          actionLabel: `Select ${d.name}`,
        };
      }),
    []
  );

  if (!isOpen) return null;

  const handleMapClick = async ({ lat, lng }) => {
    setGpsError('');
    setPicked({ name: 'Resolving place name...', lat, lng });
    setIsResolving(true);
    const placeName = await reverseGeocode(lat, lng);
    setPicked({ name: placeName, lat, lng });
    setIsResolving(false);
  };

  const handleUseMyPhoneGps = async () => {
    setGpsError('');
    setIsResolving(true);
    try {
      const pos = await getCurrentPositionAsync();
      setLivePhoneCoords(pos);
      setMapView({ center: [pos.lat, pos.lng], zoom: 11 });
      const placeName = await reverseGeocode(pos.lat, pos.lng);
      setPicked({ name: placeName, lat: pos.lat, lng: pos.lng });
    } catch (err) {
      setGpsError(err.message || 'Could not detect phone location.');
    } finally {
      setIsResolving(false);
    }
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setGpsError('');
    setIsSearching(true);
    const results = await searchMapLocation(searchQuery, true);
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

  const handleStartRoute = () => {
    if (!picked || isResolving) return;
    onSelectLocation?.(picked.name);
    onStartLiveRoute?.(picked.name, { lat: picked.lat, lng: picked.lng });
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
              Click anywhere on the India map, tap My Phone GPS, or click any gold star landmark pin.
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
          <form onSubmit={handleSearch} style={{ display: 'flex', gap: '8px', flex: '1 1 260px' }}>
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: '8px', background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(255,255,255,0.14)', borderRadius: '8px', padding: '8px 12px' }}>
              <Search size={15} color="var(--primary-accent)" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search any Indian city, hill station, or landmark..."
                style={{ background: 'transparent', border: 'none', color: 'white', outline: 'none', width: '100%', fontSize: '0.88rem' }}
              />
            </div>
            <button type="submit" className="btn-primary" style={{ padding: '8px 14px', fontSize: '0.84rem' }} disabled={isSearching}>
              {isSearching ? 'Searching...' : 'Find'}
            </button>
          </form>

          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
            <button
              type="button"
              className="chip-btn"
              style={{ cursor: 'pointer', padding: '6px 12px', display: 'inline-flex', alignItems: 'center', gap: '5px', borderColor: 'rgba(59, 130, 246, 0.5)', color: '#93c5fd' }}
              onClick={handleUseMyPhoneGps}
            >
              <LocateFixed size={13} /> My Phone GPS
            </button>
            <button
              type="button"
              className="chip-btn"
              style={{ cursor: 'pointer', padding: '6px 12px' }}
              onClick={() => setMapView({ center: [22.35, 79.0], zoom: 5 })}
            >
              Reset India View
            </button>
          </div>
        </div>

        {gpsError && (
          <div style={{ padding: '8px 20px', fontSize: '0.8rem', color: '#fde68a', background: 'rgba(251, 191, 36, 0.12)' }}>
            {gpsError}
          </div>
        )}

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
            height="360px"
            indiaOnly
            markers={catalogMarkers}
            liveLocation={livePhoneCoords}
            selectedCoords={picked ? { lat: picked.lat, lng: picked.lng } : null}
            onMapClick={handleMapClick}
            onMarkerSelect={(m) => {
              setPicked({ name: m.name, lat: m.lat, lng: m.lng });
            }}
          />
        </div>

        <div style={{ padding: '12px 20px 16px', borderTop: '1px solid rgba(255,255,255,0.08)', display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '12px' }}>
          <div style={{ fontSize: '0.88rem' }}>
            {picked ? (
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                {isResolving ? <Loader2 size={15} /> : <MapPin size={15} color="#4ade80" />}
                <span>
                  Selected: <strong>{picked.name}</strong>{' '}
                  <span style={{ color: 'var(--text-secondary)', fontSize: '0.78rem' }}>
                    ({picked.lat.toFixed(2)}, {picked.lng.toFixed(2)})
                  </span>
                </span>
              </span>
            ) : (
              <span style={{ color: 'var(--text-secondary)' }}>Click anywhere on the India map or pick a star marker.</span>
            )}
          </div>

          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={onClose}
              style={{ padding: '9px 14px', borderRadius: '8px', background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.14)', color: 'white', cursor: 'pointer', fontSize: '0.85rem' }}
            >
              Cancel
            </button>
            {fieldLabel === 'Destination' && onStartLiveRoute && (
              <button
                type="button"
                disabled={!picked || isResolving}
                onClick={handleStartRoute}
                style={{
                  padding: '9px 16px',
                  borderRadius: '8px',
                  border: '1px solid rgba(59, 130, 246, 0.55)',
                  background: 'rgba(59, 130, 246, 0.22)',
                  color: '#93c5fd',
                  cursor: !picked || isResolving ? 'not-allowed' : 'pointer',
                  fontSize: '0.85rem',
                  fontWeight: 600,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  opacity: !picked || isResolving ? 0.5 : 1,
                }}
              >
                <Navigation size={14} /> Start Live Route
              </button>
            )}
            <button
              type="button"
              className="btn-primary"
              disabled={!picked || isResolving}
              onClick={handleConfirm}
              style={{ padding: '9px 18px', fontSize: '0.85rem', display: 'inline-flex', alignItems: 'center', gap: '6px', opacity: !picked || isResolving ? 0.5 : 1 }}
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
