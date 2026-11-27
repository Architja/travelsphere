import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import './InteractiveMap.css';

function escapeHtml(str) {
  return String(str ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

const INDIA_BOUNDS = [
  [5.5, 66.5],
  [37.5, 98.5],
];

const InteractiveMap = ({
  center = [22.35, 79.0],
  zoom = 5,
  height = '420px',
  markers = [],
  selectedCoords = null,
  liveLocation = null,
  routeCoords = null,
  routeDashed = false,
  onMapClick = null,
  onMarkerSelect = null,
  fitMarkers = false,
  indiaOnly = false,
}) => {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const markerLayerRef = useRef(null);
  const selectedLayerRef = useRef(null);
  const liveLayerRef = useRef(null);
  const routeLayerRef = useRef(null);
  const onMapClickRef = useRef(onMapClick);
  const onMarkerSelectRef = useRef(onMarkerSelect);
  const initialCenterRef = useRef(center);
  const initialZoomRef = useRef(zoom);
  const initialIndiaOnlyRef = useRef(indiaOnly);

  useEffect(() => {
    onMapClickRef.current = onMapClick;
  }, [onMapClick]);

  useEffect(() => {
    onMarkerSelectRef.current = onMarkerSelect;
  }, [onMarkerSelect]);

  // Initialize Leaflet map once
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: initialCenterRef.current,
      zoom: initialZoomRef.current,
      worldCopyJump: !initialIndiaOnlyRef.current,
      minZoom: initialIndiaOnlyRef.current ? 4 : 2,
      ...(initialIndiaOnlyRef.current
        ? { maxBounds: INDIA_BOUNDS, maxBoundsViscosity: 0.9 }
        : {}),
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 18,
    }).addTo(map);

    routeLayerRef.current = L.layerGroup().addTo(map);
    markerLayerRef.current = L.layerGroup().addTo(map);
    selectedLayerRef.current = L.layerGroup().addTo(map);
    liveLayerRef.current = L.layerGroup().addTo(map);

    map.on('click', (e) => {
      onMapClickRef.current?.({ lat: e.latlng.lat, lng: e.latlng.lng });
    });

    mapRef.current = map;

    const resizeTimer = setTimeout(() => {
      map.invalidateSize();
    }, 180);

    return () => {
      clearTimeout(resizeTimer);
      map.remove();
      mapRef.current = null;
      routeLayerRef.current = null;
      markerLayerRef.current = null;
      selectedLayerRef.current = null;
      liveLayerRef.current = null;
    };
  }, []);

  // Update center/zoom when props change (when not fitting to route or markers)
  useEffect(() => {
    const map = mapRef.current;
    if (!map || fitMarkers || (routeCoords && routeCoords.length > 0)) return;
    map.setView(center, zoom, { animate: true });
  }, [center, zoom, fitMarkers, routeCoords]);

  // Render markers layer
  useEffect(() => {
    const map = mapRef.current;
    const layer = markerLayerRef.current;
    if (!map || !layer) return;

    layer.clearLayers();
    const validBounds = [];

    markers.forEach((m, idx) => {
      if (typeof m.lat !== 'number' || typeof m.lng !== 'number' || Number.isNaN(m.lat) || Number.isNaN(m.lng)) {
        return;
      }

      const pinClass = m.variant === 'gold' ? 'ts-pin gold' : 'ts-pin';
      const icon = L.divIcon({
        className: 'ts-pin-wrapper',
        html: `<div class="${pinClass}"><span class="ts-pin-inner">${escapeHtml(m.badge ?? idx + 1)}</span></div>`,
        iconSize: [24, 24],
        iconAnchor: [12, 24],
        popupAnchor: [0, -24],
      });

      const marker = L.marker([m.lat, m.lng], { icon });
      validBounds.push([m.lat, m.lng]);

      const popupEl = document.createElement('div');
      popupEl.style.minWidth = '180px';

      let html = '';
      if (m.image) {
        html += `<img src="${escapeHtml(m.image)}" alt="${escapeHtml(m.name)}" style="width:100%;height:92px;object-fit:cover;border-radius:8px;margin-bottom:8px;" />`;
      }
      html += `<div style="font-weight:700;font-size:0.95rem;">${escapeHtml(m.name)}</div>`;
      if (m.subtitle) {
        html += `<div style="font-size:0.78rem;color:rgba(255,255,255,0.72);margin-top:2px;">${escapeHtml(m.subtitle)}</div>`;
      }
      if (m.priceLabel) {
        html += `<div style="font-size:0.8rem;color:#ff7a59;font-weight:700;margin-top:4px;">${escapeHtml(m.priceLabel)}</div>`;
      }
      popupEl.innerHTML = html;

      if (onMarkerSelectRef.current) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'ts-popup-btn';
        btn.textContent = m.actionLabel || 'Select Location';
        btn.onclick = () => onMarkerSelectRef.current?.(m);
        popupEl.appendChild(btn);
      }

      marker.bindPopup(popupEl);
      marker.addTo(layer);
    });

    if (fitMarkers && validBounds.length > 0 && !(routeCoords && routeCoords.length > 0)) {
      if (validBounds.length === 1) {
        map.setView(validBounds[0], 11);
      } else {
        map.fitBounds(validBounds, { padding: [40, 40], maxZoom: 13 });
      }
    }
  }, [markers, fitMarkers, routeCoords]);

  // Render user-picked pin
  useEffect(() => {
    const map = mapRef.current;
    const layer = selectedLayerRef.current;
    if (!map || !layer) return;

    layer.clearLayers();
    if (!selectedCoords || typeof selectedCoords.lat !== 'number' || typeof selectedCoords.lng !== 'number') {
      return;
    }

    const icon = L.divIcon({
      className: 'ts-pin-wrapper',
      html: `<div class="ts-pin selected"><span class="ts-pin-inner">✓</span></div>`,
      iconSize: [28, 28],
      iconAnchor: [14, 28],
    });

    L.marker([selectedCoords.lat, selectedCoords.lng], { icon }).addTo(layer);
    if (!(routeCoords && routeCoords.length > 0)) {
      map.panTo([selectedCoords.lat, selectedCoords.lng], { animate: true });
    }
  }, [selectedCoords, routeCoords]);

  // Render live phone GPS marker
  useEffect(() => {
    const map = mapRef.current;
    const layer = liveLayerRef.current;
    if (!map || !layer) return;

    layer.clearLayers();
    if (!liveLocation || typeof liveLocation.lat !== 'number' || typeof liveLocation.lng !== 'number') {
      return;
    }

    const liveIcon = L.divIcon({
      className: 'ts-pin-wrapper',
      html: `<div class="ts-live-gps-dot"></div>`,
      iconSize: [18, 18],
      iconAnchor: [9, 9],
    });

    const gpsMarker = L.marker([liveLocation.lat, liveLocation.lng], { icon: liveIcon });
    gpsMarker.bindPopup(
      `<strong>Your Live Phone Location</strong><br/><span style="font-size:0.78rem;color:rgba(255,255,255,0.75)">Lat: ${liveLocation.lat.toFixed(4)}, Lng: ${liveLocation.lng.toFixed(4)}</span>`
    );
    gpsMarker.addTo(layer);
  }, [liveLocation]);

  // Render route polyline
  useEffect(() => {
    const map = mapRef.current;
    const layer = routeLayerRef.current;
    if (!map || !layer) return;

    layer.clearLayers();
    if (!Array.isArray(routeCoords) || routeCoords.length < 2) {
      return;
    }

    const polyline = L.polyline(routeCoords, {
      color: '#ff7a59',
      weight: 5,
      opacity: 0.92,
      dashArray: routeDashed ? '8 8' : undefined,
    }).addTo(layer);

    map.fitBounds(polyline.getBounds(), { padding: [45, 45], maxZoom: 13 });
  }, [routeCoords, routeDashed]);

  return (
    <div className="interactive-map-wrap" style={{ height }}>
      <div ref={containerRef} className="interactive-map-canvas" />
    </div>
  );
};

export default InteractiveMap;
