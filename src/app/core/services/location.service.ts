import { Injectable, signal } from '@angular/core';

export interface GovernorateOption {
  key: string;
  ar: string;
  en: string;
  lat: number;
  lng: number;
}

export const EGYPT_GOVERNORATES: GovernorateOption[] = [
  { key: 'cairo',      ar: 'القاهرة',     en: 'Cairo',       lat: 30.0444, lng: 31.2357 },
  { key: 'giza',       ar: 'الجيزة',      en: 'Giza',        lat: 30.0131, lng: 31.2089 },
  { key: 'alexandria', ar: 'الإسكندرية',  en: 'Alexandria',  lat: 31.2001, lng: 29.9187 },
  { key: 'dakahlia',   ar: 'الدقهلية',    en: 'Dakahlia',    lat: 31.0409, lng: 31.3785 },
  { key: 'sharqia',    ar: 'الشرقية',     en: 'Sharqia',     lat: 30.5877, lng: 31.5020 },
  { key: 'qalyubia',   ar: 'القليوبية',   en: 'Qalyubia',    lat: 30.4660, lng: 31.1848 },
  { key: 'gharbia',    ar: 'الغربية',     en: 'Gharbia',     lat: 30.7865, lng: 31.0004 },
  { key: 'monufia',    ar: 'المنوفية',    en: 'Monufia',     lat: 30.5972, lng: 30.9876 },
  { key: 'beheira',    ar: 'البحيرة',     en: 'Beheira',     lat: 31.0379, lng: 30.4726 },
  { key: 'assiut',     ar: 'أسيوط',       en: 'Assiut',      lat: 27.1809, lng: 31.1837 },
  { key: 'ismailia',   ar: 'الإسماعيلية', en: 'Ismailia',    lat: 30.5965, lng: 32.2715 },
  { key: 'portsaid',   ar: 'بورسعيد',     en: 'Port Said',   lat: 31.2653, lng: 32.3019 },
  { key: 'suez',       ar: 'السويس',      en: 'Suez',        lat: 29.9668, lng: 32.5498 },
  { key: 'luxor',      ar: 'الأقصر',      en: 'Luxor',       lat: 25.6872, lng: 32.6396 },
  { key: 'aswan',      ar: 'أسوان',       en: 'Aswan',       lat: 24.0889, lng: 32.8998 },
];

export interface UserCoords {
  lat: number;
  lng: number;
}

@Injectable({ providedIn: 'root' })
export class LocationService {
  readonly governorates = EGYPT_GOVERNORATES;

  coords = signal<UserCoords | null>(null);
  locating = signal(false);
  locationError = signal<string | null>(null);

  detectMyLocation(): Promise<UserCoords | null> {
    if (this.coords()) {
      return Promise.resolve(this.coords());
    }
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      this.locationError.set('LOCATION.NOT_SUPPORTED');
      return Promise.resolve(null);
    }

    this.locating.set(true);
    this.locationError.set(null);

    return new Promise(resolve => {
      navigator.geolocation.getCurrentPosition(
        pos => {
          const c: UserCoords = {
            lat: pos.coords.latitude,
            lng: pos.coords.longitude
          };
          this.coords.set(c);
          this.locating.set(false);
          resolve(c);
        },
        () => {
          this.locating.set(false);
          this.locationError.set('LOCATION.PERMISSION_DENIED');
          resolve(null);
        },
        { enableHighAccuracy: false, timeout: 8000, maximumAge: 300000 }
      );
    });
  }

  clearLocation() {
    this.coords.set(null);
    this.locationError.set(null);
  }

  /** Haversine distance in kilometers */
  distanceKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
    const R = 6371;
    const dLat = this.toRad(lat2 - lat1);
    const dLng = this.toRad(lng2 - lng1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.toRad(lat1)) * Math.cos(this.toRad(lat2)) *
      Math.sin(dLng / 2) * Math.sin(dLng / 2);
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  /** Estimate coordinates from clinic lat/lng or city/governorate fallback */
  resolveFacilityCoords(item: {
    latitude?: number | null;
    longitude?: number | null;
    city?: string | null;
    governorate?: string | null;
    address?: string | null;
  }): UserCoords | null {
    if (item.latitude != null && item.longitude != null && (item.latitude !== 0 || item.longitude !== 0)) {
      return { lat: item.latitude, lng: item.longitude };
    }
    const text = `${item.governorate || ''} ${item.city || ''} ${item.address || ''}`.toLowerCase();
    const match = this.governorates.find(g =>
      text.includes(g.ar) || text.includes(g.en.toLowerCase()) || text.includes(g.key)
    );
    return match ? { lat: match.lat, lng: match.lng } : null;
  }

  matchesGovernorate(
    item: { city?: string | null; governorate?: string | null; address?: string | null },
    govKey: string | null
  ): boolean {
    if (!govKey) return true;
    const g = this.governorates.find(x => x.key === govKey);
    if (!g) return true;
    const text = `${item.governorate || ''} ${item.city || ''} ${item.address || ''}`.toLowerCase();
    return text.includes(g.ar) || text.includes(g.en.toLowerCase()) || text.includes(g.key);
  }

  mapsUrl(item: {
    name?: string | null;
    latitude?: number | null;
    longitude?: number | null;
    address?: string | null;
    city?: string | null;
  }): string {
    if (item.latitude != null && item.longitude != null && (item.latitude !== 0 || item.longitude !== 0)) {
      return `https://www.google.com/maps/search/?api=1&query=${item.latitude},${item.longitude}`;
    }
    const q = encodeURIComponent([item.name, item.address, item.city].filter(Boolean).join(' '));
    return `https://www.google.com/maps/search/?api=1&query=${q}`;
  }

  private toRad(deg: number): number {
    return (deg * Math.PI) / 180;
  }
}
