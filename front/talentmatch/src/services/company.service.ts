// src/services/company.service.ts - COMPLETE CORRECTED VERSION
import API from './api';

export interface Company {
  id: number;
  name: string;
  industry: string;
  size: string;
  location: string;
  description: string;
  logo: string;
  coverImage: string;
  website: string;
  linkedin: string;
  twitter: string;
  foundedYear: number;
  employeesCount: string;
  jobsCount: number;
  rating: number;
}

export interface PaginatedResponse<T> {
  success: boolean;
  message: string;
  data: T[];
  pagination: {
    page: number;
    limit: number;
    totalItems: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
  };
}

interface BackendCompany {
  id: number;
  nomEntreprise?: string;
  name?: string;
  secteurActivite?: string;
  industry?: string;
  taille?: string;
  size?: string;
  ville?: string;
  location?: string;
  description?: string;
  logo?: string;
  coverImage?: string;
  website?: string;
  linkedin?: string;
  twitter?: string;
  foundedYear?: number;
  employeesCount?: string;
  jobsCount?: number;
  rating?: number;
  offreemploi?: any[];
}

interface BackendPagination {
  page: number;
  limit: number;
  totalItems: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

class CompanyService {
  /**
   * Get all companies with pagination and filters.
   * FIX #1: params are now forwarded to API.GetCompanies() instead of discarded.
   * FIX #5: pagination comes from backend response, not recalculated locally.
   */
  async getCompanies(params?: {
    page?: number;
    limit?: number;
    q?: string;
    industry?: string;
    location?: string;
    sortBy?: string;
    sortOrder?: 'ASC' | 'DESC';
  }): Promise<PaginatedResponse<Company>> {
    try {
      // Build query params, omitting 'all' industry sentinel and empty values
      const queryParams: Record<string, any> = {
        page: params?.page || 1,
        limit: params?.limit || 10,
        sortBy: params?.sortBy || 'createdAt',
        sortOrder: params?.sortOrder || 'DESC',
      };

      if (params?.q?.trim()) {
        queryParams.q = params.q.trim();
      }
      if (params?.industry && params.industry !== 'all') {
        queryParams.industry = params.industry;
      }
      if (params?.location?.trim()) {
        queryParams.location = params.location.trim();
      }

      // FIX #1: pass params so the backend actually receives page/limit/filters
      const response = await API.GetCompanies(queryParams);

      // Unwrap response envelope — backend may nest under .data or .data.data
      const responseBody = response.data;

      let companiesData: BackendCompany[] = [];
      let backendPagination: BackendPagination | null = null;

      if (responseBody) {
        // Shape: { data: [...], pagination: {...} }
        if (Array.isArray(responseBody.data)) {
          companiesData = responseBody.data;
          backendPagination = responseBody.pagination || null;
        }
        // Shape: { data: { data: [...], pagination: {...} } }
        else if (responseBody.data && Array.isArray(responseBody.data.data)) {
          companiesData = responseBody.data.data;
          backendPagination = responseBody.data.pagination || null;
        }
        // Shape: { entreprises: [...] }
        else if (Array.isArray(responseBody.entreprises)) {
          companiesData = responseBody.entreprises;
          backendPagination = responseBody.pagination || null;
        }
        // Bare array
        else if (Array.isArray(responseBody)) {
          companiesData = responseBody;
        }
      }

      const transformedData = companiesData.map((c) => this.transformToFrontendFormat(c));

      // FIX #5: prefer pagination object from backend; fall back to local calculation only
      // if the backend didn't return one (e.g. older endpoint version)
      const page = queryParams.page as number;
      const limit = queryParams.limit as number;
      const totalItems = backendPagination?.totalItems ?? companiesData.length;

      const pagination = backendPagination ?? {
        page,
        limit,
        totalItems,
        totalPages: Math.ceil(totalItems / limit),
        hasNextPage: page < Math.ceil(totalItems / limit),
        hasPreviousPage: page > 1,
      };

      return {
        success: true,
        message: 'Companies retrieved successfully',
        data: transformedData,
        pagination,
      };
    } catch (error) {
      console.error('Error in getCompanies:', error);
      throw error;
    }
  }

  /**
   * Get company by ID.
   */
  async getCompanyById(id: number): Promise<Company> {
    try {
      const response = await API.GetCompanyById(id);

      let companyData: BackendCompany = response.data;
      if (response.data?.data) {
        companyData = response.data.data;
      } else if (response.data?.entreprise) {
        companyData = response.data.entreprise;
      }

      return this.transformToFrontendFormat(companyData);
    } catch (error) {
      console.error('Error in getCompanyById:', error);
      throw error;
    }
  }

  /**
   * Search companies by name.
   */
  async searchCompanies(query: string): Promise<Company[]> {
    try {
      const response = await API.SearchCompanies(query);

      let companiesData: BackendCompany[] = [];
      const body = response.data;

      if (body) {
        if (Array.isArray(body)) {
          companiesData = body;
        } else if (Array.isArray(body.data)) {
          companiesData = body.data;
        }
      }

      return companiesData.map((c) => this.transformToFrontendFormat(c));
    } catch (error) {
      console.error('Error in searchCompanies:', error);
      throw error;
    }
  }

  /**
   * Get companies by industry.
   */
  async getCompaniesByIndustry(industry: string): Promise<Company[]> {
    try {
      const response = await API.GetCompaniesByIndustry(industry);

      let companiesData: BackendCompany[] = [];
      const body = response.data;

      if (body) {
        if (Array.isArray(body)) {
          companiesData = body;
        } else if (Array.isArray(body.data)) {
          companiesData = body.data;
        }
      }

      return companiesData.map((c) => this.transformToFrontendFormat(c));
    } catch (error) {
      console.error('Error in getCompaniesByIndustry:', error);
      throw error;
    }
  }

  /**
   * Get all industries.
   * FIX #2: returns the raw list WITHOUT prepending 'all' — the component handles that.
   */
  async getIndustries(): Promise<string[]> {
    try {
      const response = await API.GetIndustries();
      const body = response.data;

      if (body) {
        if (Array.isArray(body)) {
          return body.filter(Boolean);
        } else if (Array.isArray(body.data)) {
          return body.data.filter(Boolean);
        }
      }

      return [];
    } catch (error) {
      console.error('Error in getIndustries:', error);
      // Return sensible fallback — no 'all', component prepends it
      return ['Technology', 'Finance', 'Healthcare', 'Education', 'Retail', 'Manufacturing', 'Consulting'];
    }
  }

  /**
   * Create new company.
   */
  async createCompany(companyData: Partial<Company>): Promise<Company> {
    try {
      const backendData = this.transformToBackendFormat(companyData);
      const response = await API.RegisterCompany(backendData);

      let newCompany: BackendCompany = response.data;
      if (response.data?.data) newCompany = response.data.data;
      else if (response.data?.entreprise) newCompany = response.data.entreprise;

      return this.transformToFrontendFormat(newCompany);
    } catch (error) {
      console.error('Error in createCompany:', error);
      throw error;
    }
  }

  /**
   * Update company.
   * FIX #6: now passes the id to the correct PATCH /entreprises/:id endpoint.
   */
  async updateCompany(id: number, companyData: Partial<Company>): Promise<Company> {
    try {
      const backendData = this.transformToBackendFormat(companyData);
      // FIX #6: id is forwarded; UpdateCompanyProfile now calls PATCH /entreprises/:id
      const response = await API.UpdateCompanyProfile(id, backendData);

      let updatedCompany: BackendCompany = response.data;
      if (response.data?.data) updatedCompany = response.data.data;

      return this.transformToFrontendFormat(updatedCompany);
    } catch (error) {
      console.error('Error in updateCompany:', error);
      throw error;
    }
  }

  /**
   * Delete company.
   */
  async deleteCompany(_id: number): Promise<void> {
    throw new Error('Delete company not implemented in API yet');
  }

  /**
   * Get featured companies.
   */
  async getFeaturedCompanies(): Promise<Company[]> {
    try {
      const response = await API.GetFeaturedCompanies();

      let companiesData: BackendCompany[] = [];
      const body = response.data;

      if (body) {
        if (Array.isArray(body)) {
          companiesData = body;
        } else if (Array.isArray(body.data)) {
          companiesData = body.data;
        }
      }

      return companiesData.map((c) => this.transformToFrontendFormat(c));
    } catch (error) {
      console.error('Error in getFeaturedCompanies:', error);
      throw error;
    }
  }

  // ──────────────────────────────────────────────
  // Private helpers
  // ──────────────────────────────────────────────

  /** Backend (FR field names) → Frontend (EN field names) */
  private transformToFrontendFormat(company: BackendCompany): Company {
    return {
      id: company.id,
      name: company.nomEntreprise || company.name || '',
      industry: company.secteurActivite || company.industry || '',
      size: company.taille || company.size || '',
      location: company.ville || company.location || '',
      description: company.description || '',
      logo: company.logo || '',
      coverImage: company.coverImage || '',
      website: company.website || '',
      linkedin: company.linkedin || '',
      twitter: company.twitter || '',
      foundedYear: company.foundedYear || 0,
      employeesCount: company.employeesCount || '',
      jobsCount: company.offreemploi?.length ?? company.jobsCount ?? 0,
      rating: company.rating || 4.5,
    };
  }

  /** Frontend (EN field names) → Backend (FR field names) */
  private transformToBackendFormat(company: Partial<Company>): Partial<BackendCompany> {
    return {
      nomEntreprise: company.name,
      secteurActivite: company.industry,
      taille: company.size,
      ville: company.location,
      description: company.description,
      logo: company.logo,
      coverImage: company.coverImage,
      website: company.website,
      linkedin: company.linkedin,
      twitter: company.twitter,
      foundedYear: company.foundedYear,
      employeesCount: company.employeesCount,
    };
  }
}

export default new CompanyService();