import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  Navigation,
  LocateFixed,
  Square,
  ExternalLink,
  AlertCircle,
  Route as RouteIcon,
  Clock,
  ChevronDown,
  ChevronUp,
  MapPin,
} from 'lucide-react';
import InteractiveMap from './InteractiveMap';
import { fetchRoadRoute, getCurrentPositionAsync, haversineKm } from '../services/routing';
import { searchMapLocation, reverseGeocode } from '../services/geocoding';

const LiveRouteNavigator = ({
  destinationName,
  destinationCoords = null,
  spots = [],
  autoStartSignal = '',
}) => {
  const destCoordKey =
    destinationCoords && typeof destinationCoords.lat === 'number' && typeof destinationCoords.lng === 'number'
      ? `${destinationName || ''}|${destinationCoords.lat.toFixed(5)},${destinationCoords.lng.toFixed(5)}`
      : destinationName || '';

  const [targetState, setTargetState] = useState({ destKey: destCoordKey, idx: -1 });
  const [geocodedDest, setGeocodedDest] = useState(null);
  const [liveCoords, setLiveCoords] = useState(null);
  const [originLabel, setOriginLabel] = useState('');
  const [isTracking, setIsTracking] = useState(false);
  const [isLoadingRoute, setIsLoadingRoute] = useState(false);
  const [routeState, setRouteState] = useState(null);
  const [gpsError, setGpsError] = useState('');
  const [pickStartMode, setPickStartMode] = useState(false);
  const [showSteps, setShowSteps] = useState(false);

  const watchIdRef = useRef(null);
  const lastRoutedOriginRef = useRef(null);
  const liveCoordsRef = useRef(null);
  const lastAutoSignalRef = useRef('');

  useEffect(() => {
    liveCoordsRef.current = liveCoords;
  }, [liveCoords]);

  const selectedTargetIdx = targetState.destKey === destCoordKey ? targetState.idx : -1;

  const resolvedDest = useMemo(() => {
    if (destinationCoords && typeof destinationCoords.lat === 'number' && typeof destinationCoords.lng === 'number') {
      return destinationCoords;
    }
    if (geocodedDest?.key === destCoordKey) {
      return { lat: geocodedDest.lat, lng: geocodedDest.lng };
    }
    return null;
  }, [destinationCoords, geocodedDest, destCoordKey]);

  const routeData = routeState?.destKey === destCoordKey ? routeState.route : null;

  const validSpots = useMemo(
    () => (Array.isArray(spots) ? spots.filter((s) => typeof s.lat === 'number' && typeof s.lng === 'number') : []),
    [spots]
  );

  const activeTarget = useMemo(() => {
    if (selectedTargetIdx >= 0 && validSpots[selectedTargetIdx]) {
      const s = validSpots[selectedTargetIdx];
      return { name: s.name, lat: s.lat, lng: s.lng };
    }
    if (resolvedDest && typeof resolvedDest.lat === 'number' && typeof resolvedDest.lng === 'number') {
      return { name: destinationName, lat: resolvedDest.lat, lng: resolvedDest.lng };
    }
    return null;
  }, [selectedTargetIdx, validSpots, resolvedDest, destinationName]);

  useEffect(() => {
    if (destinationCoords && typeof destinationCoords.lat === 'number' && typeof destinationCoords.lng === 'number') {
      return;
    }

    let cancelled = false;
    (async () => {
      if (!destinationName) return;
      const results = await searchMapLocation(destinationName, true);
      if (!cancelled && results.length > 0) {
        setGeocodedDest({ key: destCoordKey, lat: results[0].lat, lng: results[0].lng });
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [destCoordKey, destinationName, destinationCoords]);

  const stopLiveTracking = () => {
    if (watchIdRef.current !== null && typeof navigator !== 'undefined' && navigator.geolocation) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    setIsTracking(false);
  };

  useEffect(() => {
    return () => {
      if (watchIdRef.current !== null && typeof navigator !== 'undefined' && navigator.geolocation) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
    };
  }, []);

  const updateRouteFromOrigin = useCallback(async (origin, target, force = false) => {
    if (!origin || !target) return;
    const prev = lastRoutedOriginRef.current;
    if (
      !force &&
      prev &&
      prev.destKey === destCoordKey &&
      haversineKm(prev.lat, prev.lng, origin.lat, origin.lng) < 0.25
    ) {
      return;
    }

    lastRoutedOriginRef.current = { destKey: destCoordKey, lat: origin.lat, lng: origin.lng };
    setIsLoadingRoute(true);
    const route = await fetchRoadRoute(origin, target);
    setRouteState({ destKey: destCoordKey, route });
    setIsLoadingRoute(false);
  }, [destCoordKey]);

  const handleSelectTarget = (idx) => {
    setTargetState({ destKey: destCoordKey, idx });
    const nextTarget =
      idx >= 0 && validSpots[idx]
        ? { name: validSpots[idx].name, lat: validSpots[idx].lat, lng: validSpots[idx].lng }
        : resolvedDest && typeof resolvedDest.lat === 'number' && typeof resolvedDest.lng === 'number'
          ? { name: destinationName, lat: resolvedDest.lat, lng: resolvedDest.lng }
          : null;
    if (liveCoordsRef.current && nextTarget) {
      updateRouteFromOrigin(liveCoordsRef.current, nextTarget, true);
    }
  };

  const startLiveRoute = useCallback(async () => {
    setGpsError('');
    setPickStartMode(false);

    let target = activeTarget;
    if (!target && destinationName) {
      setIsLoadingRoute(true);
      const found = await searchMapLocation(destinationName, true);
      if (found.length > 0) {
        target = { name: destinationName, lat: found[0].lat, lng: found[0].lng };
        setGeocodedDest({ key: destCoordKey, lat: found[0].lat, lng: found[0].lng });
      }
      setIsLoadingRoute(false);
    }

    if (!target) {
      setGpsError(`Could not find coordinates for "${destinationName}". Try picking a spot on the map.`);
      return;
    }

    try {
      setIsLoadingRoute(true);
      const pos = await getCurrentPositionAsync();
      setLiveCoords(pos);
      setIsTracking(true);

      reverseGeocode(pos.lat, pos.lng).then((lbl) => setOriginLabel(lbl));
      await updateRouteFromOrigin(pos, target, true);

      if (watchIdRef.current !== null) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
      watchIdRef.current = navigator.geolocation.watchPosition(
        (update) => {
          const next = {
            lat: update.coords.latitude,
            lng: update.coords.longitude,
            accuracy: update.coords.accuracy,
          };
          setLiveCoords(next);
          updateRouteFromOrigin(next, target, false);
        },
        () => {
          // Keep existing route if GPS briefly drops
        },
        { enableHighAccuracy: true, maximumAge: 5000, timeout: 15000 }
      );
    } catch (err) {
      setIsLoadingRoute(false);
      setIsTracking(false);
      setGpsError(err.message || 'Unable to access live device GPS.');
      setPickStartMode(true);
    }
  }, [activeTarget, destCoordKey, destinationName, updateRouteFromOrigin]);

  useEffect(() => {
    if (!autoStartSignal || autoStartSignal === lastAutoSignalRef.current) return;
    lastAutoSignalRef.current = autoStartSignal;
    let cancelled = false;
    Promise.resolve().then(() => {
      if (!cancelled) {
        startLiveRoute();
      }
    });
    return () => {
      cancelled = true;
    };
  }, [autoStartSignal, startLiveRoute]);

  const handleManualStartClick = async ({ lat, lng }) => {
    if (!pickStartMode) return;
    stopLiveTracking();
    setGpsError('');
    const customOrigin = { lat, lng, accuracy: null };
    setLiveCoords(customOrigin);
    setPickStartMode(false);
    const lbl = await reverseGeocode(lat, lng);
    setOriginLabel(lbl);
    if (activeTarget) {
      await updateRouteFromOrigin(customOrigin, activeTarget, true);
    }
  };

  const mapMarkers = useMemo(() => {
    const list = [];
    if (resolvedDest && typeof resolvedDest.lat === 'number' && typeof resolvedDest.lng === 'number') {
      list.push({
        id: 'main-dest',
        name: destinationName,
        subtitle: 'Trip Destination',
        lat: resolvedDest.lat,
        lng: resolvedDest.lng,
        variant: 'gold',
        badge: '★',
      });
    }
    validSpots.forEach((s, idx) => {
      list.push({
        id: `${s.name}-${idx}`,
        name: s.name,
        subtitle: `${s.category} • Best: ${s.bestTime}`,
        lat: s.lat,
        lng: s.lng,
        badge: idx + 1,
      });
    });
    return list;
  }, [resolvedDest, destinationName, validSpots]);

  const googleMapsDirUrl =
    liveCoords && activeTarget
      ? `https://www.google.com/maps/dir/?api=1&origin=${liveCoords.lat},${liveCoords.lng}&destination=${activeTarget.lat},${activeTarget.lng}&travelmode=driving`
      : activeTarget
      ? `https://www.google.com/maps/dir/?api=1&destination=${activeTarget.lat},${activeTarget.lng}&travelmode=driving`
      : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(destinationName || 'India')}`;

  return (
    <div className="cards-stack">
      <div className="info-card highlight" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
          <div>
            <h4 style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '1.05rem' }}>
              <Navigation size={17} color="var(--primary-accent)" /> Live Route from Your Phone to {activeTarget?.name || destinationName}
            </h4>
            <p style={{ fontSize: '0.83rem', color: 'var(--text-secondary)', marginTop: '3px' }}>
              Tracks your live phone GPS and plots the real road route on the India map.
            </p>
          </div>

          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {isTracking ? (
              <button
                type="button"
                onClick={stopLiveTracking}
                style={{
                  padding: '9px 15px',
                  borderRadius: '8px',
                  border: '1px solid rgba(248, 113, 113, 0.5)',
                  background: 'rgba(248, 113, 113, 0.18)',
                  color: '#fca5a5',
                  cursor: 'pointer',
                  fontSize: '0.84rem',
                  fontWeight: 600,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                }}
              >
                <Square size={14} /> Stop Live GPS
              </button>
            ) : (
              <button
                type="button"
                className="btn-primary"
                onClick={startLiveRoute}
                disabled={isLoadingRoute}
                style={{ padding: '9px 16px', fontSize: '0.85rem', display: 'inline-flex', alignItems: 'center', gap: '7px' }}
              >
                <LocateFixed size={15} /> {isLoadingRoute ? 'Locating...' : 'Start Live Route'}
              </button>
            )}

            <button
              type="button"
              onClick={() => setPickStartMode((v) => !v)}
              style={{
                padding: '9px 13px',
                borderRadius: '8px',
                border: `1px solid ${pickStartMode ? 'var(--primary-accent)' : 'rgba(255,255,255,0.16)'}`,
                background: pickStartMode ? 'rgba(255,122,89,0.22)' : 'rgba(255,255,255,0.06)',
                color: 'white',
                cursor: 'pointer',
                fontSize: '0.82rem',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
              }}
            >
              <MapPin size={14} /> {pickStartMode ? 'Click Map for Start...' : 'Pick Start on Map'}
            </button>

            <a
              href={googleMapsDirUrl}
              target="_blank"
              rel="noreferrer"
              style={{
                padding: '9px 13px',
                borderRadius: '8px',
                border: '1px solid rgba(255,255,255,0.16)',
                background: 'rgba(255,255,255,0.06)',
                color: 'white',
                fontSize: '0.82rem',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
              }}
            >
              Google Maps <ExternalLink size={13} />
            </a>
          </div>
        </div>

        {validSpots.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', alignItems: 'center' }}>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginRight: '4px' }}>Route to:</span>
            <button
              type="button"
              className="chip-btn"
              onClick={() => handleSelectTarget(-1)}
              style={{
                cursor: 'pointer',
                borderColor: selectedTargetIdx === -1 ? 'var(--primary-accent)' : undefined,
                color: selectedTargetIdx === -1 ? 'var(--primary-accent)' : undefined,
              }}
            >
              {destinationName} Center
            </button>
            {validSpots.map((s, idx) => (
              <button
                key={`${s.name}-${idx}`}
                type="button"
                className="chip-btn"
                onClick={() => handleSelectTarget(idx)}
                style={{
                  cursor: 'pointer',
                  borderColor: selectedTargetIdx === idx ? 'var(--primary-accent)' : undefined,
                  color: selectedTargetIdx === idx ? 'var(--primary-accent)' : undefined,
                }}
              >
                {idx + 1}. {s.name}
              </button>
            ))}
          </div>
        )}

        {gpsError && (
          <div style={{ padding: '10px 12px', borderRadius: '8px', background: 'rgba(251, 191, 36, 0.12)', border: '1px solid rgba(251, 191, 36, 0.3)', color: '#fde68a', fontSize: '0.83rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <AlertCircle size={15} />
            <span>{gpsError} You can also click <strong>&quot;Pick Start on Map&quot;</strong> and click your starting point on the India map below.</span>
          </div>
        )}

        {pickStartMode && !gpsError && (
          <div style={{ padding: '8px 12px', borderRadius: '8px', background: 'rgba(59, 130, 246, 0.14)', border: '1px solid rgba(59, 130, 246, 0.35)', color: '#93c5fd', fontSize: '0.82rem' }}>
            Tap anywhere on the India map below to set your starting location and calculate the route.
          </div>
        )}

        {liveCoords && routeData && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '10px' }}>
            <div style={{ background: 'rgba(0,0,0,0.28)', padding: '10px 12px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.08)' }}>
              <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>
                {isTracking ? 'Live Phone GPS' : 'Start Point'}
              </div>
              <div style={{ fontSize: '0.9rem', fontWeight: 600, marginTop: '3px', color: isTracking ? '#4ade80' : 'white' }}>
                {originLabel || `${liveCoords.lat.toFixed(3)}, ${liveCoords.lng.toFixed(3)}`}
              </div>
            </div>
            <div style={{ background: 'rgba(0,0,0,0.28)', padding: '10px 12px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.08)' }}>
              <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <RouteIcon size={12} color="var(--primary-accent)" /> Distance Remaining
              </div>
              <div style={{ fontSize: '1.1rem', fontWeight: 700, marginTop: '2px', color: 'var(--primary-accent)' }}>
                {routeData.distanceKm} km
              </div>
            </div>
            <div style={{ background: 'rgba(0,0,0,0.28)', padding: '10px 12px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.08)' }}>
              <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <Clock size={12} color="var(--secondary-accent)" /> Estimated Travel Time
              </div>
              <div style={{ fontSize: '1.05rem', fontWeight: 700, marginTop: '2px' }}>
                {routeData.durationText}
              </div>
            </div>
          </div>
        )}

        {routeData?.note && (
          <div style={{ fontSize: '0.82rem', color: '#fde68a' }}>{routeData.note}</div>
        )}
      </div>

      <InteractiveMap
        center={activeTarget ? [activeTarget.lat, activeTarget.lng] : [22.35, 79.0]}
        zoom={activeTarget ? 10 : 5}
        height="360px"
        indiaOnly
        fitMarkers={!routeData}
        markers={mapMarkers}
        liveLocation={liveCoords}
        routeCoords={routeData?.coordinates || null}
        routeDashed={routeData?.mode === 'aerial'}
        onMapClick={handleManualStartClick}
      />

      {routeData?.steps && routeData.steps.length > 0 && (
        <div className="info-card">
          <button
            type="button"
            onClick={() => setShowSteps((v) => !v)}
            style={{ width: '100%', background: 'none', border: 'none', color: 'white', cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontWeight: 600, fontSize: '0.92rem' }}
          >
            <span>Turn-by-Turn Route Directions ({routeData.steps.length} steps)</span>
            {showSteps ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </button>

          {showSteps && (
            <div style={{ marginTop: '12px', display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '260px', overflowY: 'auto' }}>
              {routeData.steps.map((step, i) => (
                <div
                  key={i}
                  style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', padding: '8px 10px', borderRadius: '8px', background: 'rgba(255,255,255,0.03)', fontSize: '0.84rem' }}
                >
                  <span>
                    <strong style={{ color: 'var(--primary-accent)', marginRight: '6px' }}>{i + 1}.</strong>
                    {step.instruction}
                  </span>
                  <span style={{ color: 'var(--text-secondary)', whiteSpace: 'nowrap', fontSize: '0.78rem' }}>
                    {step.distanceText}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default LiveRouteNavigator;
