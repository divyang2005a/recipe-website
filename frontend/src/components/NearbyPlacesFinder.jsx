import React, { useState, useEffect } from 'react';
import { MapPin, Navigation, ExternalLink, Search, Loader2 } from 'lucide-react';
import { nearbyLocationService } from '../services/nearbyLocationService';
import { useTheme } from '../context/ThemeContext';

const DISTANCE_OPTIONS = [1, 3, 5, 10, 15];

export default function NearbyPlacesFinder({ dishName = '', compact = false, autoLocateOnMount = false }) {
  const { isDark } = useTheme();
  const [coords, setCoords] = useState(null);
  const [locationLabel, setLocationLabel] = useState('');
  const [cityInput, setCityInput] = useState('');
  const [radiusKm, setRadiusKm] = useState(5);
  const [places, setPlaces] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [hasSearched, setHasSearched] = useState(false);

  const loadPlacesForCoords = async (c, label, distKm) => {
    setLoading(true);
    setError('');
    try {
      const nearby = await nearbyLocationService.fetchNearbyFoodPlaces(c.lat, c.lon, dishName, distKm);
      setPlaces(nearby);
      setHasSearched(true);
    } catch (err) {
      setError(err.message || 'Could not fetch nearby places.');
    } finally {
      setLoading(false);
    }
  };

  const handleUseMyLocation = async (distOverride = radiusKm) => {
    setLoading(true);
    setError('');
    try {
      const c = await nearbyLocationService.getUserCoordinates();
      setCoords(c);
      const [label, nearby] = await Promise.all([
        nearbyLocationService.reverseGeocode(c.lat, c.lon),
        nearbyLocationService.fetchNearbyFoodPlaces(c.lat, c.lon, dishName, distOverride)
      ]);
      setLocationLabel(label);
      setPlaces(nearby);
      setHasSearched(true);
    } catch (err) {
      setError(err.message || 'Live location permission denied. Please enter your city or area below.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (autoLocateOnMount) {
      handleUseMyLocation(radiusKm);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoLocateOnMount, dishName]);

  const handleSearchCity = async (e) => {
    e.preventDefault();
    if (!cityInput.trim()) return;
    setLoading(true);
    setError('');
    try {
      const geo = await nearbyLocationService.geocodeCity(cityInput);
      if (!geo) {
        setError('City or area not found. Please try a nearby city name.');
        setLoading(false);
        return;
      }
      const nextCoords = { lat: geo.lat, lon: geo.lon };
      setCoords(nextCoords);
      setLocationLabel(geo.label);
      const nearby = await nearbyLocationService.fetchNearbyFoodPlaces(geo.lat, geo.lon, dishName, radiusKm);
      setPlaces(nearby);
      setHasSearched(true);
    } catch (err) {
      setError(err.message || 'Could not fetch nearby places.');
    } finally {
      setLoading(false);
    }
  };

  const handleDistanceChange = (km) => {
    setRadiusKm(km);
    if (coords) {
      loadPlacesForCoords(coords, locationLabel, km);
    }
  };

  const externalLinks = nearbyLocationService.getExternalNearbyLinks(dishName, coords, locationLabel);
  const embeddedMapUrl = coords ? nearbyLocationService.getEmbeddedMapUrl(coords.lat, coords.lon, radiusKm) : null;

  const cardBg = isDark ? '#1B0D11' : '#FFFFFF';
  const innerBg = isDark ? '#2B161C' : '#E2DDE3';
  const borderCol = isDark ? '#462831' : '#D5CED7';
  const primaryCol = isDark ? '#C85A6E' : '#651926';

  return (
    <div
      className={`${compact ? 'p-3.5' : 'p-5 sm:p-6'} rounded-2xl border space-y-3.5 transition-colors overflow-hidden`}
      style={{ backgroundColor: cardBg, borderColor: borderCol }}
    >
      {/* Header */}
      <div className={`flex flex-col ${compact ? 'items-stretch' : 'sm:flex-row sm:items-center justify-between'} gap-3`}>
        <div className="flex items-start gap-2.5 min-w-0">
          <div
            className="w-8 h-8 rounded-xl flex items-center justify-center text-white shrink-0 shadow-sm mt-0.5"
            style={{ backgroundColor: primaryCol }}
          >
            <MapPin className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <h4 className="font-serif font-semibold text-sm text-[#041A26] dark:text-white leading-snug">
              {compact ? 'Nearby Restaurants' : `Where to Find ${dishName ? `"${dishName}"` : 'This Dish'} Near You`}
            </h4>
            <p className="text-[11px] text-[#274A59] dark:text-[#C2D4D3] leading-snug mt-0.5">
              {locationLabel
                ? `Within ${radiusKm} km of ${locationLabel}`
                : 'Use live GPS or enter your area & distance'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => handleUseMyLocation(radiusKm)}
          disabled={loading}
          className={`flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-white shadow-sm transition-opacity disabled:opacity-50 shrink-0 ${compact ? 'w-full' : ''}`}
          style={{ backgroundColor: primaryCol }}
        >
          {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Navigation className="w-3.5 h-3.5" />}
          <span>{loading ? 'Locating...' : 'Use Live Location'}</span>
        </button>
      </div>

      {/* Distance Selector (Ask user how far they want to search) */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-bold text-neutral-600 dark:text-neutral-300 mr-1">
            Distance Radius:
          </span>
          {DISTANCE_OPTIONS.map((km) => (
            <button
              key={km}
              type="button"
              onClick={() => handleDistanceChange(km)}
              className="px-2.5 py-1 rounded-lg text-[11px] font-mono font-bold border transition-all active:scale-95"
              style={{
                backgroundColor: radiusKm === km ? primaryCol : innerBg,
                color: radiusKm === km ? '#FFFFFF' : (isDark ? '#E5E5E5' : '#212121'),
                borderColor: radiusKm === km ? primaryCol : borderCol
              }}
            >
              {km} km
            </button>
          ))}
        </div>
      </div>

      {/* Manual City / Area Input + Direct Maps/Zomato/Swiggy Links */}
      <div className={`flex flex-col ${compact ? '' : 'sm:flex-row'} gap-2`}>
        <form onSubmit={handleSearchCity} className="flex gap-2 flex-grow min-w-0">
          <input
            type="text"
            value={cityInput}
            onChange={(e) => setCityInput(e.target.value)}
            placeholder="Enter your location/area..."
            className="flex-grow min-w-0 px-3 py-2 rounded-xl text-xs border focus:outline-none text-[#041A26] dark:text-white"
            style={{ backgroundColor: innerBg, borderColor: borderCol }}
          />
          <button
            type="submit"
            disabled={loading}
            className="px-3 py-2 rounded-xl text-xs font-semibold border flex items-center gap-1 text-[#041A26] dark:text-white shrink-0 whitespace-nowrap"
            style={{ backgroundColor: innerBg, borderColor: borderCol }}
          >
            <Search className="w-3.5 h-3.5" />
            <span>Show Map</span>
          </button>
        </form>

        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
          <a
            href={externalLinks.googleMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="px-3 py-2 rounded-xl text-[11px] font-semibold border flex items-center gap-1 hover:border-[#7B9DA5] dark:hover:border-[#EAA52C] transition-colors text-[#041A26] dark:text-white"
            style={{ backgroundColor: innerBg, borderColor: borderCol }}
          >
            <span>Google Maps</span>
            <ExternalLink className="w-3 h-3" />
          </a>
          <a
            href={externalLinks.zomatoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="px-3 py-2 rounded-xl text-[11px] font-semibold border flex items-center gap-1 hover:border-[#7B9DA5] dark:hover:border-[#EAA52C] transition-colors text-[#7B9DA5] dark:text-[#EAA52C]"
            style={{ backgroundColor: innerBg, borderColor: borderCol }}
          >
            <span>Zomato</span>
            <ExternalLink className="w-3 h-3" />
          </a>
          <a
            href={externalLinks.swiggyUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="px-3 py-2 rounded-xl text-[11px] font-semibold border flex items-center gap-1 hover:border-[#B98235] dark:hover:border-[#EAA52C] transition-colors text-[#B98235] dark:text-[#EAA52C]"
            style={{ backgroundColor: innerBg, borderColor: borderCol }}
          >
            <span>Swiggy</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </div>

      {/* Error State */}
      {error && (
        <div className="p-2.5 rounded-xl bg-[#B84F48]/10 border border-[#B84F48]/25 text-xs text-[#B84F48] dark:text-[#E07A73] font-semibold">
          {error}
        </div>
      )}

      {/* Live Interactive Map */}
      {embeddedMapUrl && (
        <div className="rounded-2xl overflow-hidden border shadow-sm" style={{ borderColor: borderCol }}>
          <iframe
            title="Nearby Restaurants Live Map"
            src={embeddedMapUrl}
            className="w-full h-56 sm:h-64 border-0"
            loading="lazy"
          />
        </div>
      )}

      {/* Real Nearby Places Results */}
      {hasSearched && !loading && (
        places.length === 0 ? (
          <p className="text-xs text-neutral-500 dark:text-neutral-400">
            No OpenStreetMap restaurant entries found within {radiusKm} km. Try increasing the distance above or open <strong>Google Maps</strong> / <strong>Zomato</strong> / <strong>Swiggy</strong>!
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            {places.map((place) => (
              <a
                key={place.id}
                href={place.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="p-3 rounded-xl border flex flex-col justify-between gap-1.5 hover:border-[#7B9DA5] dark:hover:border-[#EAA52C] transition-colors group"
                style={{ backgroundColor: innerBg, borderColor: borderCol }}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold truncate group-hover:text-[#7B9DA5] dark:group-hover:text-[#EAA52C] text-[#041A26] dark:text-white">
                      {place.name}
                    </p>
                    <p className="text-[10px] text-[#274A59] dark:text-[#C2D4D3] truncate capitalize">
                      {place.cuisine}
                    </p>
                  </div>
                  <span className="text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded bg-[#C2D4D3] dark:bg-[#2E1B12] text-[#B98235] dark:text-[#EAA52C] shrink-0">
                    {place.distanceKm} km
                  </span>
                </div>
                <div className="flex items-center justify-between text-[10px] text-[#274A59] dark:text-[#C2D4D3] pt-1 border-t" style={{ borderColor: borderCol }}>
                  <span className="truncate">{place.address}</span>
                  <span className="flex items-center gap-0.5 text-[#7B9DA5] dark:text-[#EAA52C] font-semibold shrink-0 ml-1">
                    Directions <ExternalLink className="w-2.5 h-2.5" />
                  </span>
                </div>
              </a>
            ))}
          </div>
        )
      )}
    </div>
  );
}
