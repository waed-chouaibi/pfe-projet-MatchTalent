// src/entreprise/utils/company-mapper.util.ts - COMPLETE CORRECTED VERSION
// FIX #10: this was dead code — transformToFrontendFormat was duplicated inline in both
// the controller and the service. Centralise here and import from both places.

import { Entreprise } from '../entities/entreprise.entity';
import { ResponseCompanyDto } from '../dto/response-company.dto';

export class CompanyMapper {
  /**
   * Transform a single Entreprise entity to the frontend-friendly DTO.
   * Use this in both EntrepriseController and EntrepriseService instead of
   * maintaining duplicate private transformToFrontendFormat() methods.
   */
  static toResponseDto(entreprise: Partial<Entreprise>): ResponseCompanyDto {
    return new ResponseCompanyDto({
      id: entreprise.id,
      name: entreprise.nomEntreprise,
      industry: entreprise.secteurActivite,
      size: entreprise.taille,
      location: entreprise.ville,
      description: entreprise.description,
      logo: entreprise.logo,
      coverImage: entreprise.coverImage,
      website: entreprise.website,
      linkedin: entreprise.linkedin,
      twitter: entreprise.twitter,
      foundedYear: entreprise.foundedYear,
      employeesCount: entreprise.employeesCount,
      jobsCount: entreprise.offreemploi?.length ?? 0,
      rating: (entreprise as any).rating ?? 4.5,
    });
  }

  /**
   * Transform multiple Entreprise entities.
   */
  static toResponseDtoArray(entreprises: Partial<Entreprise>[]): ResponseCompanyDto[] {
    return entreprises.map((e) => this.toResponseDto(e));
  }

  /**
   * Strip sensitive fields before serialisation.
   * Returns a new object — does not mutate the original entity.
   */
  static sanitize(entreprise: Entreprise): Omit<Entreprise, 'password' | 'role'> {
    const { password, role, ...safeData } = entreprise as any;
    return safeData;
  }
}