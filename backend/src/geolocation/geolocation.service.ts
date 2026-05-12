// src/geolocation/geolocation.service.ts
import { Injectable, Logger } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class GeolocationService {
  private readonly logger = new Logger(GeolocationService.name);
  private readonly OPEN_CAGE_API_KEY: string;
  private readonly GEOCODING_CACHE = new Map<string, { lat: number; lng: number; country: string }>();

  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
  ) {
    this.OPEN_CAGE_API_KEY = this.configService.get('OPEN_CAGE_API_KEY') || '';
  }

  async geocodeCity(city: string, country?: string): Promise<{ lat: number; lng: number; country: string } | null> {
    const cacheKey = `${city}-${country || ''}`;
    
    if (this.GEOCODING_CACHE.has(cacheKey)) {
      return this.GEOCODING_CACHE.get(cacheKey) || null;
    }

    try {
      const query = country ? `${city}, ${country}` : city;
      const url = `https://api.opencagedata.com/geocode/v1/json?q=${encodeURIComponent(query)}&key=${this.OPEN_CAGE_API_KEY}&limit=1`;
      
      const response = await firstValueFrom(this.httpService.get(url));
      
      if (response.data.results && response.data.results.length > 0) {
        const result = response.data.results[0];
        const coordinates = {
          lat: result.geometry.lat,
          lng: result.geometry.lng,
          country: result.components.country || country || '',
        };
        
        this.GEOCODING_CACHE.set(cacheKey, coordinates);
        return coordinates;
      }
    } catch (error: any) {
      this.logger.error(`Geocoding failed for ${city}: ${error.message}`);
    }
    
    return null;
  }

  calculateDistance(lat1: number, lng1: number, lat2: number, lng2: number): number | null {
    if (!lat1 || !lng1 || !lat2 || !lng2) return null;
    
    const R = 6371;
    const dLat = this.toRad(lat2 - lat1);
    const dLng = this.toRad(lng2 - lng1);
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
              Math.cos(this.toRad(lat1)) * Math.cos(this.toRad(lat2)) *
              Math.sin(dLng / 2) * Math.sin(dLng / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  private toRad(degrees: number): number {
    return degrees * (Math.PI / 180);
  }
}