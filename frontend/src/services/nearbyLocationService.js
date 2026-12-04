/**
 * nearbyLocationService.js
 * Finds real nearby restaurants, cafes, and food spots around the user's location
 * using Browser Geolocation + OpenStreetMap Nominatim & Overpass APIs (free, no key needed)
 * plus direct Google Maps / Zomato / Swiggy deep links for the exact searched dish.
 */

function haversineKm(lat1, lon1, lat2, lon2) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  return Number((R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))).toFixed(2));
}

export const nearbyLocationService = {
  /**
   * Request user's browser GPS location
   */
  getUserCoordinates() {
    return new Promise((resolve, reject) => {
      if (!navigator?.geolocation) {
        reject(new Error('Geolocation is not supported by your browser.'));
        return;
      }
      navigator.geolocation.getCurrentPosition(
        (pos) => resolve({ lat: pos.coords.latitude, lon: pos.coords.longitude }),
        (err) => reject(new Error(err.message || 'Location permission denied.')),
        { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 }
      );
    });
  },

  /**
   * Geocode a manually entered city/area name via OpenStreetMap Nominatim
   */
  async geocodeCity(cityName) {
    if (!cityName?.trim()) return null;
    const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(cityName.trim())}`;
    const res = await fetch(url, { headers: { Accept: 'application/json' } });
    if (!res.ok) return null;
    const data = await res.json();
    if (Array.isArray(data) && data[0]) {
      return {
        lat: parseFloat(data[0].lat),
        lon: parseFloat(data[0].lon),
        label: data[0].display_name.split(',').slice(0, 2).join(', ')
      };
    }
    return null;
  },

  /**
   * Reverse geocode coordinates to readable city/area
   */
  async reverseGeocode(lat, lon) {
    try {
      const url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}`;
      const res = await fetch(url, { headers: { Accept: 'application/json' } });
      if (!res.ok) return 'Your Current Location';
      const data = await res.json();
      const addr = data?.address || {};
      return [addr.suburb || addr.neighbourhood || addr.city_district, addr.city || addr.town || addr.state]
        .filter(Boolean)
        .join(', ') || 'Your Current Location';
    } catch (_) {
      return 'Your Current Location';
    }
  },

  /**
   * Query real nearby restaurants/cafes/food spots within chosen radiusKm using OpenStreetMap Overpass API
   */
  async fetchNearbyFoodPlaces(lat, lon, dishName = '', radiusKm = 5) {
    const clampedKm = Math.max(1, Math.min(25, Number(radiusKm) || 5));
    const radiusMeters = Math.round(clampedKm * 1000);
    const query = `
      [out:json][timeout:12];
      (
        node["amenity"~"restaurant|cafe|fast_food|food_court"](around:${radiusMeters},${lat},${lon});
        way["amenity"~"restaurant|cafe|fast_food|food_court"](around:${radiusMeters},${lat},${lon});
      );
      out center 30;
    `;
    const res = await fetch('https://overpass-api.de/api/interpreter', {
      method: 'POST',
      body: query
    });
    if (!res.ok) throw new Error('Unable to fetch nearby places right now.');
    const data = await res.json();

    const dishKeywords = (dishName || '')
      .toLowerCase()
      .split(/\s+/)
      .filter(w => w.length > 2);

    const places = (data?.elements || [])
      .map(el => {
        const pLat = el.lat || el.center?.lat;
        const pLon = el.lon || el.center?.lon;
        const tags = el.tags || {};
        if (!pLat || !pLon || !tags.name) return null;

        const cuisine = (tags.cuisine || tags.amenity || 'Restaurant').replace(/;/g, ', ');
        const address = [tags['addr:street'], tags['addr:suburb'], tags['addr:city']].filter(Boolean).join(', ');
        const distanceKm = haversineKm(lat, lon, pLat, pLon);
        if (distanceKm > clampedKm) return null;
        const searchBlob = `${tags.name} ${cuisine}`.toLowerCase();
        const isDishMatch = dishKeywords.some(kw => searchBlob.includes(kw));

        return {
          id: `${el.type}-${el.id}`,
          name: tags.name,
          type: tags.amenity || 'restaurant',
          cuisine,
          address: address || 'Nearby area',
          distanceKm,
          lat: pLat,
          lon: pLon,
          isDishMatch,
          mapsUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${tags.name} ${pLat},${pLon}`)}`
        };
      })
      .filter(Boolean)
      .sort((a, b) => {
        if (a.isDishMatch !== b.isDishMatch) return a.isDishMatch ? -1 : 1;
        return a.distanceKm - b.distanceKm;
      })
      .slice(0, 12);

    return places;
  },

  /**
   * Generate a live embedded OpenStreetMap iframe URL centered on (lat, lon) scaled to radiusKm
   */
  getEmbeddedMapUrl(lat, lon, radiusKm = 5) {
    const delta = Math.max(0.01, (Number(radiusKm) || 5) * 0.009);
    const left = (lon - delta).toFixed(5);
    const bottom = (lat - delta).toFixed(5);
    const right = (lon + delta).toFixed(5);
    const top = (lat + delta).toFixed(5);
    return `https://www.openstreetmap.org/export/embed.html?bbox=${left}%2C${bottom}%2C${right}%2C${top}&layer=mapnik&marker=${lat}%2C${lon}`;
  },

  /**
   * Build real external search links for the searched dish near user's location
   */
  getExternalNearbyLinks(dishName = '', coords = null, locationLabel = '') {
    const q = dishName?.trim() || 'restaurants';
    const locPart = locationLabel && locationLabel !== 'Your Current Location' ? ` near ${locationLabel}` : ' near me';
    const mapsQuery = coords
      ? `https://www.google.com/maps/search/${encodeURIComponent(q)}/@${coords.lat},${coords.lon},14z`
      : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q + locPart)}`;

    return {
      googleMapsUrl: mapsQuery,
      zomatoUrl: `https://www.zomato.com/search?q=${encodeURIComponent(q)}`,
      swiggyUrl: `https://www.swiggy.com/search?query=${encodeURIComponent(q)}`
    };
  }
};

