/**
 * Deterministic Distance & Delivery ETA Model
 *
 * 1. Computes great-circle distance in km using the Haversine formula.
 * 2. Models urban Indian courier travel time:
 *    - 3 minutes pickup/handoff overhead
 *    - 4.5 minutes per km (~13.3 km/h average urban speed)
 *    - Minimum 5 minutes travel time
 * 3. ETA = prepMinutes (max across cart items) + travelMinutes.
 */

const EARTH_RADIUS_KM = 6371;

function toRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

export function haversineDistanceKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(EARTH_RADIUS_KM * c * 100) / 100;
}

export function estimateTravelMinutes(distanceKm: number): number {
  const clampedDistance = Math.max(0, Math.min(distanceKm, 100));
  return Math.max(5, Math.ceil(clampedDistance * 4.5 + 3));
}

export function calculateDeliveryEta(params: {
  restaurantLat: number;
  restaurantLng: number;
  userLat: number;
  userLng: number;
  prepMinutes: number;
}): { distanceKm: number; travelMinutes: number; etaMinutes: number } {
  const distanceKm = haversineDistanceKm(
    params.restaurantLat,
    params.restaurantLng,
    params.userLat,
    params.userLng
  );
  const travelMinutes = estimateTravelMinutes(distanceKm);
  const prepMinutes = Math.max(1, Math.round(params.prepMinutes));
  return {
    distanceKm,
    travelMinutes,
    etaMinutes: prepMinutes + travelMinutes,
  };
}
