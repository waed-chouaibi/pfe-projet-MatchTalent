// src/entreprise/entreprise-old.controller.ts - COMPLETE CORRECTED VERSION
// Backward-compat shim: redirects singular /entreprise routes → plural /entreprises

import { Controller, Get, Param, Query, Res, HttpStatus } from '@nestjs/common';
import { Response } from 'express';
import { Public } from '../common/decorators/public.decorator';

// FIX #7: was redirecting to '/companies' which doesn't exist.
// Correct target is '/entreprises' (the new controller's base path).

@Controller('entreprise') // singular — kept for backward compatibility
@Public()
export class EntrepriseOldController {

  @Get()
  findAllOld(@Res() response: Response) {
    return response.redirect(HttpStatus.MOVED_PERMANENTLY, '/entreprises');
  }

  @Get('search')
  searchOld(@Query('q') query: string, @Res() response: Response) {
    const qs = query ? `?q=${encodeURIComponent(query)}` : '';
    return response.redirect(HttpStatus.MOVED_PERMANENTLY, `/entreprises/search${qs}`);
  }

  @Get('industries')
  industriesOld(@Res() response: Response) {
    return response.redirect(HttpStatus.MOVED_PERMANENTLY, '/entreprises/industries');
  }

  @Get('featured')
  featuredOld(@Res() response: Response) {
    return response.redirect(HttpStatus.MOVED_PERMANENTLY, '/entreprises/featured');
  }

  @Get('industry/:industry')
  industryOld(@Param('industry') industry: string, @Res() response: Response) {
    return response.redirect(HttpStatus.MOVED_PERMANENTLY, `/entreprises/industry/${encodeURIComponent(industry)}`);
  }

  // Keep :id last so it doesn't swallow named sub-routes above
  @Get(':id')
  findOneOld(@Param('id') id: string, @Res() response: Response) {
    return response.redirect(HttpStatus.MOVED_PERMANENTLY, `/entreprises/${id}`);
  }
}