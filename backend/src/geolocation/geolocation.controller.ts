// src/geolocation/geolocation.controller.ts
import { Controller, Get, Query, Res, HttpStatus } from '@nestjs/common';
import { GeolocationService } from './geolocation.service';
import { Response } from 'express';

@Controller('geolocation')
export class GeolocationController {
  constructor(private readonly geolocationService: GeolocationService) {}

  @Get('geocode')
  async geocode(
    @Query('city') city: string, 
    @Query('country') country: string, 
    @Res() response: Response
  ) {
    try {
      const result = await this.geolocationService.geocodeCity(city, country);
      return response.status(HttpStatus.OK).json({
        success: true,
        data: result,
      });
    } catch (error: any) {
      return response.status(HttpStatus.BAD_REQUEST).json({
        success: false,
        message: error.message || 'Geocoding failed',
      });
    }
  }
}