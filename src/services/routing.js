export function haversineKm(lat1, lng1, lat2, lng2) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function formatDuration(seconds) {
  if (!Number.isFinite(seconds) || seconds <= 0) return '—';
  const totalMins = Math.round(seconds / 60);
  const hours = Math.floor(totalMins / 60);
  const mins = totalMins % 60;
  if (hours === 0) return `${mins} min`;
  if (mins === 0) return `${hours} hr`;
  return `${hours} hr ${mins} min`;
}

export function formatStepDistance(meters) {
  if (!Number.isFinite(meters)) return '';
  if (meters < 1000) return `${Math.round(meters)} m`;
  return `${(meters / 1000).toFixed(1)} km`;
}

export function getCurrentPositionAsync(options = { enableHighAccuracy: true, timeout: 10000, maximumAge: 5000 }) {
  return new Promise((resolve, reject) => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      reject(new Error('GPS geolocation is not supported on this browser or device.'));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        resolve({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          accuracy: pos.coords.accuracy,
          speed: pos.coords.speed,
        });
      },
      (err) => {
        if (err.code === 1) {
          reject(new Error('Location permission denied. Please enable GPS/location access in browser settings.'));
        } else if (err.code === 2) {
          reject(new Error('Device location unavailable right now. Make sure GPS is turned on.'));
        } else {
          reject(new Error('Timed out while getting your phone GPS location.'));
        }
      },
      options
    );
  });
}

function formatManeuver(step) {
  const type = step?.maneuver?.type || 'continue';
  const modifier = step?.maneuver?.modifier ? ` ${step.maneuver.modifier}` : '';
  const road = step?.name ? ` onto ${step.name}` : '';
  if (type === 'depart') return `Head${modifier}${road}`;
  if (type === 'arrive') return 'Arrive at destination';
  if (type === 'turn') return `Turn${modifier}${road}`;
  if (type === 'roundabout' || type === 'rotary') return `Take roundabout${road}`;
  if (type === 'merge') return `Merge${modifier}${road}`;
  if (type === 'fork') return `Keep${modifier} at fork${road}`;
  return `${type.charAt(0).toUpperCase() + type.slice(1)}${modifier}${road}`;
}

export async function fetchRoadRoute(originCoords, destCoords) {
  const directKm = haversineKm(originCoords.lat, originCoords.lng, destCoords.lat, destCoords.lng);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 7000);

  try {
    const url = `https://router.project-osrm.org/route/v1/driving/${originCoords.lng},${originCoords.lat};${destCoords.lng},${destCoords.lat}?overview=full&geometries=geojson&steps=true`;
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();

    if (data?.code !== 'Ok' || !Array.isArray(data.routes) || data.routes.length === 0) {
      throw new Error(data?.message || 'No road route');
    }

    const route = data.routes[0];
    const coords = (route.geometry?.coordinates || []).map(([lng, lat]) => [lat, lng]);
    const steps = (route.legs?.[0]?.steps || []).slice(0, 30).map((s) => ({
      instruction: formatManeuver(s),
      distanceText: formatStepDistance(s.distance),
      durationText: formatDuration(s.duration),
    }));

    return {
      mode: 'driving',
      coordinates: coords.length ? coords : [[originCoords.lat, originCoords.lng], [destCoords.lat, destCoords.lng]],
      distanceKm: Math.round((route.distance / 1000) * 10) / 10,
      durationSec: route.duration,
      durationText: formatDuration(route.duration),
      steps,
      note: null,
    };
  } catch {
    return {
      mode: 'aerial',
      coordinates: [
        [originCoords.lat, originCoords.lng],
        [destCoords.lat, destCoords.lng],
      ],
      distanceKm: Math.round(directKm * 10) / 10,
      durationSec: null,
      durationText: `~${Math.max(1, Math.round(directKm / 650))} hr flight / transit`,
      steps: [],
      note: 'Direct driving route unavailable (island or long-distance crossing) — showing straight-line path.',
    };
  } finally {
    clearTimeout(timer);
  }
}
