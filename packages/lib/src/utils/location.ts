import type { BihCity } from '@kupi-auto/types';
import { BIH_CITIES } from '@kupi-auto/types';

export interface Coordinates {
  lat: number;
  lng: number;
}

// BiH major cities coordinates
export const CITY_COORDINATES: Record<BihCity, Coordinates> = {
  'Sarajevo': { lat: 43.8563, lng: 18.4131 },
  'Banja Luka': { lat: 44.7586, lng: 17.1953 },
  'Mostar': { lat: 43.3438, lng: 17.8078 },
  'Tuzla': { lat: 44.5386, lng: 18.6708 },
  'Zenica': { lat: 44.2033, lng: 17.9061 },
  'Bihać': { lat: 44.8167, lng: 15.8708 },
  'Bijeljina': { lat: 44.7589, lng: 19.2142 },
  'Prijedor': { lat: 44.9742, lng: 16.7097 },
  'Doboj': { lat: 44.7317, lng: 18.0856 },
  'Travnik': { lat: 44.2286, lng: 17.6656 },
  'Goražde': { lat: 43.6681, lng: 18.9781 },
  'Trebinje': { lat: 42.7117, lng: 18.3439 },
};

export function calculateDistance(
  coord1: Coordinates,
  coord2: Coordinates
): number {
  const R = 6371; // Earth's radius in kilometers
  const dLat = toRadians(coord2.lat - coord1.lat);
  const dLng = toRadians(coord2.lng - coord1.lng);

  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(coord1.lat)) * Math.cos(toRadians(coord2.lat)) *
    Math.sin(dLng / 2) * Math.sin(dLng / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export function toRadians(degrees: number): number {
  return degrees * (Math.PI / 180);
}

export function getCityCoordinates(city: string): Coordinates | null {
  return CITY_COORDINATES[city as BihCity] || null;
}

export function findNearbyListings(
  userLocation: Coordinates,
  listings: Array<{ location: { geo: { lat: number; lng: number } } }>,
  radiusKm: number
): Array<{ distance: number; listing: any }> {
  return listings
    .map(listing => ({
      listing,
      distance: calculateDistance(userLocation, {
        lat: listing.location.geo.lat,
        lng: listing.location.geo.lng,
      })
    }))
    .filter(item => item.distance <= radiusKm)
    .sort((a, b) => a.distance - b.distance);
}

export function formatDistance(distanceKm: number): string {
  if (distanceKm < 1) {
    return `${Math.round(distanceKm * 1000)}m`;
  }
  return `${Math.round(distanceKm)}km`;
}

export function getCurrentLocation(): Promise<Coordinates> {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Geolocation is not supported by this browser.'));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
      },
      (error) => {
        switch (error.code) {
          case error.PERMISSION_DENIED:
            reject(new Error('User denied the request for Geolocation.'));
            break;
          case error.POSITION_UNAVAILABLE:
            reject(new Error('Location information is unavailable.'));
            break;
          case error.TIMEOUT:
            reject(new Error('The request to get user location timed out.'));
            break;
          default:
            reject(new Error('An unknown error occurred.'));
            break;
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 300000, // 5 minutes
      }
    );
  });
}

export function isValidCity(city: string): city is BihCity {
  return BIH_CITIES.includes(city as BihCity);
}

export function searchCities(query: string): BihCity[] {
  const normalizedQuery = query.toLowerCase().trim();

  if (!normalizedQuery) return [...BIH_CITIES];

  return BIH_CITIES.filter(city =>
    city.toLowerCase().includes(normalizedQuery)
  );
}

export function getDefaultLocation(): { city: BihCity; coordinates: Coordinates } {
  return {
    city: 'Sarajevo',
    coordinates: CITY_COORDINATES['Sarajevo'],
  };
}