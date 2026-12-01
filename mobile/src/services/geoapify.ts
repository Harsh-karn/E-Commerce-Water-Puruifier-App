export interface GeoSuggestion {
  id: string;
  formatted: string;
  city: string;
  state: string;
  pincode: string;
  lat: number;
  lng: number;
}

const GEOAPIFY_KEY = process.env.EXPO_PUBLIC_GEOAPIFY_API_KEY || '';

export async function searchAddress(queryText: string): Promise<GeoSuggestion[]> {
  const q = queryText.trim();
  if (q.length < 3) return [];

  if (GEOAPIFY_KEY) {
    try {
      const url = `https://api.geoapify.com/v1/geocode/autocomplete?text=${encodeURIComponent(
        q
      )}&filter=countrycode:in&limit=5&apiKey=${GEOAPIFY_KEY}`;
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        return (data.features || []).map((f: any, idx: number) => ({
          id: f.properties.place_id || String(idx),
          formatted: f.properties.formatted || q,
          city: f.properties.city || f.properties.county || '',
          state: f.properties.state || '',
          pincode: f.properties.postcode || '',
          lat: f.properties.lat,
          lng: f.properties.lon,
        }));
      }
    } catch {
      // Fallback to OSM Nominatim below
    }
  }

  try {
    const url = `https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&countrycodes=in&limit=5&q=${encodeURIComponent(
      q
    )}`;
    const res = await fetch(url, {
      headers: { 'User-Agent': 'CalifncoAquaApp/1.0' },
    });
    if (!res.ok) return [];
    const list = await res.json();
    return list.map((item: any) => ({
      id: String(item.place_id),
      formatted: item.display_name,
      city:
        item.address?.city ||
        item.address?.town ||
        item.address?.state_district ||
        '',
      state: item.address?.state || '',
      pincode: item.address?.postcode || '',
      lat: Number(item.lat),
      lng: Number(item.lon),
    }));
  } catch {
    return [];
  }
}

export async function reverseGeocode(
  lat: number,
  lng: number
): Promise<GeoSuggestion> {
  if (GEOAPIFY_KEY) {
    try {
      const url = `https://api.geoapify.com/v1/geocode/reverse?lat=${lat}&lon=${lng}&apiKey=${GEOAPIFY_KEY}`;
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        const f = data.features?.[0];
        if (f) {
          return {
            id: f.properties.place_id || `${lat},${lng}`,
            formatted: f.properties.formatted || `${lat.toFixed(4)}, ${lng.toFixed(4)}`,
            city: f.properties.city || f.properties.county || '',
            state: f.properties.state || '',
            pincode: f.properties.postcode || '',
            lat,
            lng,
          };
        }
      }
    } catch {
      // Fallback below
    }
  }

  try {
    const url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&addressdetails=1`;
    const res = await fetch(url, {
      headers: { 'User-Agent': 'CalifncoAquaApp/1.0' },
    });
    if (res.ok) {
      const item = await res.json();
      return {
        id: String(item.place_id || `${lat},${lng}`),
        formatted: item.display_name || `${lat.toFixed(4)}, ${lng.toFixed(4)}`,
        city:
          item.address?.city ||
          item.address?.town ||
          item.address?.state_district ||
          '',
        state: item.address?.state || '',
        pincode: item.address?.postcode || '',
        lat,
        lng,
      };
    }
  } catch {
    // Ignore
  }

  return {
    id: `${lat},${lng}`,
    formatted: `Pinned Location (${lat.toFixed(4)}, ${lng.toFixed(4)})`,
    city: '',
    state: '',
    pincode: '',
    lat,
    lng,
  };
}
