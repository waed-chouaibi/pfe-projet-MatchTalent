import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like } from 'typeorm';
import { Entreprise } from '../../entreprise/entities/entreprise.entity';
import { Offreemploi } from '../../offreemploi/entities/offreemploi.entity';

@Injectable()
export class AdminCompaniesService {
  private readonly logger = new Logger(AdminCompaniesService.name);

  constructor(
    @InjectRepository(Entreprise)
    private companyRepository: Repository<Entreprise>,
    @InjectRepository(Offreemploi)
    private jobRepository: Repository<Offreemploi>,
  ) {}

  async findAll(page: number = 1, limit: number = 10, search?: string, status?: string) {
    const where: any = {};
    
    if (search) {
      where.nomEntreprise = Like(`%${search}%`);
    }

    const [companies, total] = await this.companyRepository.findAndCount({
      where,
      relations: ['offreemploi'],
      order: { createdAt: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });

    return {
      companies: companies.map(c => ({
        ...c,
        jobCount: c.offreemploi?.length || 0,
      })),
      total,
      page,
      totalPages: Math.ceil(total / limit),
      limit,
    };
  }

  async findOne(id: number) {
    const company = await this.companyRepository.findOne({
      where: { id },
      relations: ['offreemploi', 'notifications'],
    });
    
    if (!company) {
      throw new NotFoundException(`Company with ID ${id} not found`);
    }

    return {
      ...company,
      jobCount: company.offreemploi?.length || 0,
      notificationCount: company.notifications?.length || 0,
    };
  }

  async approveCompany(id: number) {
    const company = await this.companyRepository.findOne({ where: { id } });
    
    if (!company) {
      throw new NotFoundException(`Company with ID ${id} not found`);
    }

    this.logger.log(`Company ${company.nomEntreprise} (ID: ${id}) approved by admin`);

    return {
      success: true,
      message: 'Company approved successfully',
      companyId: id,
      companyName: company.nomEntreprise,
      approvedAt: new Date(),
    };
  }

  async rejectCompany(id: number, reason?: string) {
    const company = await this.companyRepository.findOne({ where: { id } });
    
    if (!company) {
      throw new NotFoundException(`Company with ID ${id} not found`);
    }

    this.logger.log(`Company ${company.nomEntreprise} (ID: ${id}) rejected by admin. Reason: ${reason || 'No reason provided'}`);

    return {
      success: true,
      message: 'Company rejected successfully',
      companyId: id,
      companyName: company.nomEntreprise,
      reason,
      rejectedAt: new Date(),
    };
  }

  async deleteCompany(id: number) {
    const company = await this.companyRepository.findOne({ where: { id } });
    
    if (!company) {
      throw new NotFoundException(`Company with ID ${id} not found`);
    }

    await this.companyRepository.delete(id);

    this.logger.log(`Company ${company.nomEntreprise} (ID: ${id}) deleted by admin`);

    return {
      success: true,
      message: 'Company deleted successfully',
      companyId: id,
      companyName: company.nomEntreprise,
      deletedAt: new Date(),
    };
  }

  async getCompanyStatistics() {
    const totalCompanies = await this.companyRepository.count();
    
    // Get companies with jobs
    const companiesWithJobs = await this.companyRepository
      .createQueryBuilder('company')
      .leftJoin('company.offreemploi', 'job')
      .groupBy('company.id')
      .having('COUNT(job.id) > 0')
      .getCount();

    // Get industry distribution
    const industryDistribution = await this.companyRepository
      .createQueryBuilder('company')
      .select('company.secteurActivite', 'industry')
      .addSelect('COUNT(*)', 'count')
      .where('company.secteurActivite IS NOT NULL')
      .groupBy('company.secteurActivite')
      .getRawMany();

    // Get city distribution
    const cityDistribution = await this.companyRepository
      .createQueryBuilder('company')
      .select('company.ville', 'city')
      .addSelect('COUNT(*)', 'count')
      .where('company.ville IS NOT NULL')
      .groupBy('company.ville')
      .orderBy('count', 'DESC')
      .limit(10)
      .getRawMany();

    return {
      totalCompanies,
      companiesWithJobs,
      companiesWithoutJobs: totalCompanies - companiesWithJobs,
      industryDistribution,
      topCities: cityDistribution,
      timestamp: new Date(),
    };
  }

  async getCompanyDetailsForModeration(id: number) {
    const company = await this.companyRepository.findOne({
      where: { id },
      relations: ['offreemploi', 'notifications'],
    });
    
    if (!company) {
      throw new NotFoundException(`Company with ID ${id} not found`);
    }

    return {
      id: company.id,
      name: company.nomEntreprise,
      email: company.email,
      phone: company.telephone,
      website: company.website,
      linkedin: company.linkedin,
      twitter: company.twitter,
      description: company.description,
      industry: company.secteurActivite,
      size: company.taille,
      city: company.ville,
      foundedYear: company.foundedYear,
      employeesCount: company.employeesCount,
      logo: company.logo,
      coverImage: company.coverImage,
      jobCount: company.offreemploi?.length || 0,
      jobs: company.offreemploi?.map(job => ({
        id: job.id,
        title: job.titre,
        createdAt: job.created_at,
      })),
      createdAt: company.createdAt,
      updatedAt: company.updatedAt,
    };
  }
}
