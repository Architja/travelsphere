export async function reverseGeocode(lat, lng) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);
  try {
    const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lng)}&zoom=10&accept-language=en`;
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    const addr = data?.address || {};
    const place =
      addr.city ||
      addr.town ||
      addr.village ||
      addr.municipality ||
      addr.county ||
      addr.state_district ||
      addr.state ||
      data?.name ||
      '';
    const country = addr.country || '';

    if (place && country) {
      return place.toLowerCase() === country.toLowerCase() ? place : `${place}, ${country}`;
    }
    if (place || country) {
      return place || country;
    }
    if (data?.display_name) {
      return data.display_name.split(',').slice(0, 2).join(',').trim();
    }
    return `${lat.toFixed(2)}, ${lng.toFixed(2)}`;
  } catch {
    return `${lat.toFixed(2)}, ${lng.toFixed(2)}`;
  } finally {
    clearTimeout(timer);
  }
}

export async function searchMapLocation(query, indiaOnly = true) {
  if (!query || !query.trim()) return [];
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);
  try {
    const countryParam = indiaOnly ? '&countrycodes=in' : '';
    const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&q=${encodeURIComponent(query.trim())}&limit=5&accept-language=en${countryParam}`;
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) return [];
    const results = await res.json();
    if (!Array.isArray(results)) return [];
    return results.map((item) => ({
      name: item.display_name?.split(',').slice(0, 2).join(',').trim() || query.trim(),
      fullName: item.display_name || query.trim(),
      lat: Number(item.lat),
      lng: Number(item.lon),
    }));
  } catch {
    return [];
  } finally {
    clearTimeout(timer);
  }
}
