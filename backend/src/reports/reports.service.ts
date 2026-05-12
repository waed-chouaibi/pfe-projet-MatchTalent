// src/reports/reports.service.ts - COMPLETE FIXED VERSION
import { Injectable, Logger, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import { Report, ReportType, ReportStatus, ReportFormat, ReportFrequency } from './entities/report.entity';
import { CreateReportDto } from './dto/create-report.dto';
import { UtilisateurService } from '../utilisateur/utilisateur.service';
import { EntrepriseService } from '../entreprise/entreprise.service';
import { OffreemploiService } from '../offreemploi/offreemploi.service';
import { CondidatureService } from '../condidature/condidature.service';
import * as fs from 'fs';
import * as path from 'path';

// Dynamic imports to avoid type issues
const ExcelJS = require('exceljs');
const PDFDocument = require('pdfkit');

@Injectable()
export class ReportsService {
  private readonly logger = new Logger(ReportsService.name);
  private readonly reportsDir = path.join(process.cwd(), 'uploads', 'reports');

  constructor(
    @InjectRepository(Report)
    private reportRepository: Repository<Report>,
    private userService: UtilisateurService,
    private companyService: EntrepriseService,
    private jobService: OffreemploiService,
    private applicationService: CondidatureService,
  ) {
    if (!fs.existsSync(this.reportsDir)) {
      fs.mkdirSync(this.reportsDir, { recursive: true });
    }
  }

  async create(adminId: number, dto: CreateReportDto): Promise<Report> {
    const reportData: Partial<Report> = {
      name: dto.name,
      description: dto.description,
      type: dto.type,
      format: dto.format,
      frequency: dto.frequency,
      filters: dto.filters || {},
      configuration: dto.configuration || {},
      generatedBy: adminId,
      scheduledAt: dto.scheduledAt ? new Date(dto.scheduledAt) : undefined,
      status: ReportStatus.PENDING,
      isActive: true,
      downloadCount: 0,
    };
    
    const report = this.reportRepository.create(reportData);
    const saved = await this.reportRepository.save(report);
    
    this.logger.log(`📊 Report created: ${saved.name} (ID: ${saved.id})`);
    
    if (dto.frequency === ReportFrequency.ONE_TIME && !dto.scheduledAt) {
      this.generateReport(saved.id, adminId).catch(error => {
        this.logger.error(`Failed to generate report ${saved.id}: ${error.message}`);
      });
    }
    
    return saved;
  }

  async generateReport(reportId: number, adminId: number): Promise<any> {
    const report = await this.findOne(reportId);
    
    if (!report.isActive) {
      throw new BadRequestException('Report is inactive');
    }
    
    report.status = ReportStatus.PROCESSING;
    await this.reportRepository.save(report);
    
    try {
      const data = await this.collectReportData(report.type, report.filters);
      const fileInfo = await this.generateFile(report, data);
      
      report.status = ReportStatus.COMPLETED;
      report.fileUrl = fileInfo.url;
      report.fileSize = fileInfo.size;
      report.generatedAt = new Date();
      report.generatedBy = adminId;
      await this.reportRepository.save(report);
      
      this.logger.log(`✅ Report generated: ${report.name} (${fileInfo.url})`);
      
      return {
        id: report.id,
        name: report.name,
        url: fileInfo.url,
        size: fileInfo.size,
        generatedAt: report.generatedAt,
      };
    } catch (error: any) {
      report.status = ReportStatus.FAILED;
      report.errorMessage = error.message;
      await this.reportRepository.save(report);
      this.logger.error(`❌ Report generation failed: ${error.message}`);
      throw error;
    }
  }

  private async collectReportData(type: ReportType, filters?: any): Promise<any> {
    const startDate = filters?.startDate ? new Date(filters.startDate) : null;
    const endDate = filters?.endDate ? new Date(filters.endDate) : null;
    
    switch (type) {
      case ReportType.USER_GROWTH:
        return this.collectUserGrowthData(startDate, endDate);
      case ReportType.COMPANY_GROWTH:
        return this.collectCompanyGrowthData(startDate, endDate);
      case ReportType.JOB_TRENDS:
        return this.collectJobTrendsData(startDate, endDate);
      case ReportType.APPLICATION_STATS:
        return this.collectApplicationStatsData(startDate, endDate);
      case ReportType.PLATFORM_USAGE:
        return this.collectPlatformUsageData(startDate, endDate);
      default:
        return {};
    }
  }

  private async collectUserGrowthData(startDate: Date | null, endDate: Date | null): Promise<any> {
    // Get users - handle both array and paginated response
    const usersResult = await this.userService.findAll();
    const users = Array.isArray(usersResult) ? usersResult : (usersResult as any).data || [];
    
    let filteredUsers = users;
    if (startDate) {
      filteredUsers = filteredUsers.filter((u: any) => new Date(u.dateInscription) >= startDate);
    }
    if (endDate) {
      filteredUsers = filteredUsers.filter((u: any) => new Date(u.dateInscription) <= endDate);
    }
    
    const monthlyData = new Map<string, number>();
    for (const user of filteredUsers) {
      const date = new Date(user.dateInscription);
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      monthlyData.set(monthKey, (monthlyData.get(monthKey) || 0) + 1);
    }
    
    const roles = new Map<string, number>();
    for (const user of filteredUsers) {
      roles.set(user.role, (roles.get(user.role) || 0) + 1);
    }
    
    return {
      totalUsers: filteredUsers.length,
      monthlyGrowth: Array.from(monthlyData.entries()).map(([month, count]) => ({ month, count })),
      usersByRole: Array.from(roles.entries()).map(([role, count]) => ({ role, count })),
    };
  }

  private async collectCompanyGrowthData(startDate: Date | null, endDate: Date | null): Promise<any> {
    const companiesResult = await this.companyService.findAll();
    const companies = Array.isArray(companiesResult) ? companiesResult : (companiesResult as any).data || [];
    
    let filteredCompanies = companies;
    if (startDate) {
      filteredCompanies = filteredCompanies.filter((c: any) => new Date(c.dateInscription) >= startDate);
    }
    if (endDate) {
      filteredCompanies = filteredCompanies.filter((c: any) => new Date(c.dateInscription) <= endDate);
    }
    
    const monthlyData = new Map<string, number>();
    for (const company of filteredCompanies) {
      const date = new Date(company.dateInscription);
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      monthlyData.set(monthKey, (monthlyData.get(monthKey) || 0) + 1);
    }
    
    const industries = new Map<string, number>();
    for (const company of filteredCompanies) {
      industries.set(company.secteurActivite, (industries.get(company.secteurActivite) || 0) + 1);
    }
    
    return {
      totalCompanies: filteredCompanies.length,
      monthlyGrowth: Array.from(monthlyData.entries()).map(([month, count]) => ({ month, count })),
      companiesByIndustry: Array.from(industries.entries()).map(([industry, count]) => ({ industry, count })),
    };
  }

  private async collectJobTrendsData(startDate: Date | null, endDate: Date | null): Promise<any> {
    const jobsResult = await this.jobService.findAll({ page: 1, limit: 10000 });
    const jobs = (jobsResult as any).data || jobsResult || [];
    
    let filteredJobs = jobs;
    if (startDate) {
      filteredJobs = filteredJobs.filter((j: any) => new Date(j.datePublication) >= startDate);
    }
    if (endDate) {
      filteredJobs = filteredJobs.filter((j: any) => new Date(j.datePublication) <= endDate);
    }
    
    const industries = new Map<string, number>();
    const locations = new Map<string, number>();
    
    for (const job of filteredJobs) {
      const industry = job.secteurActivite || job.secteur || 'Unknown';
      const location = job.localisation || job.ville || 'Remote';
      industries.set(industry, (industries.get(industry) || 0) + 1);
      locations.set(location, (locations.get(location) || 0) + 1);
    }
    
    return {
      totalJobs: filteredJobs.length,
      activeJobs: filteredJobs.filter((j: any) => j.statut === 'active' || j.status === 'active').length,
      jobsByIndustry: Array.from(industries.entries()).map(([industry, count]) => ({ industry, count })),
      jobsByLocation: Array.from(locations.entries()).map(([location, count]) => ({ location, count })),
    };
  }

  private async collectApplicationStatsData(startDate: Date | null, endDate: Date | null): Promise<any> {
    const applicationsResult = await this.applicationService.findAll();
    const applications = Array.isArray(applicationsResult) ? applicationsResult : (applicationsResult as any).data || [];
    
    let filteredApps = applications;
    if (startDate) {
      filteredApps = filteredApps.filter((a: any) => new Date(a.dateCandidature) >= startDate);
    }
    if (endDate) {
      filteredApps = filteredApps.filter((a: any) => new Date(a.dateCandidature) <= endDate);
    }
    
    const statuses = new Map<string, number>();
    const monthlyData = new Map<string, number>();
    
    for (const app of filteredApps) {
      statuses.set(app.statut, (statuses.get(app.statut) || 0) + 1);
      const date = new Date(app.dateCandidature);
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      monthlyData.set(monthKey, (monthlyData.get(monthKey) || 0) + 1);
    }
    
    const jobsResult = await this.jobService.findAll({ page: 1, limit: 10000 });
    const totalJobs = ((jobsResult as any).data || jobsResult || []).length;
    
    return {
      totalApplications: filteredApps.length,
      applicationsByStatus: Array.from(statuses.entries()).map(([status, count]) => ({ status, count })),
      applicationsByMonth: Array.from(monthlyData.entries()).map(([month, count]) => ({ month, count })),
      averagePerJob: totalJobs > 0 ? filteredApps.length / totalJobs : 0,
    };
  }

  private async collectPlatformUsageData(startDate: Date | null, endDate: Date | null): Promise<any> {
    const usersResult = await this.userService.findAll();
    const companiesResult = await this.companyService.findAll();
    const jobsResult = await this.jobService.findAll({ page: 1, limit: 10000 });
    const applicationsResult = await this.applicationService.findAll();
    
    const users = Array.isArray(usersResult) ? usersResult : (usersResult as any).data || [];
    const companies = Array.isArray(companiesResult) ? companiesResult : (companiesResult as any).data || [];
    const jobs = (jobsResult as any).data || jobsResult || [];
    const applications = Array.isArray(applicationsResult) ? applicationsResult : (applicationsResult as any).data || [];
    
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    return {
      activeUsers: users.filter((u: any) => {
        const lastLogin = u.lastLogin ? new Date(u.lastLogin) : null;
        return lastLogin && lastLogin >= thirtyDaysAgo;
      }).length,
      activeCompanies: companies.filter((c: any) => {
        const lastActive = c.lastActive ? new Date(c.lastActive) : null;
        return lastActive && lastActive >= thirtyDaysAgo;
      }).length,
      totalJobs: jobs.length,
      totalApplications: applications.length,
      matchRate: jobs.length > 0 ? (applications.length / jobs.length) * 100 : 0,
    };
  }

  private async generateFile(report: Report, data: any): Promise<{ url: string; size: number }> {
    const timestamp = Date.now();
    const filename = `${report.name.toLowerCase().replace(/\s/g, '_')}_${timestamp}`;
    
    switch (report.format) {
      case ReportFormat.EXCEL:
        return this.generateExcelFile(filename, report, data);
      case ReportFormat.CSV:
        return this.generateCsvFile(filename, report, data);
      case ReportFormat.PDF:
      default:
        return this.generatePdfFile(filename, report, data);
    }
  }

  private async generateExcelFile(filename: string, report: Report, data: any): Promise<{ url: string; size: number }> {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet(report.name.substring(0, 31));
    
    worksheet.mergeCells('A1:D1');
    const titleCell = worksheet.getCell('A1');
    titleCell.value = report.name;
    titleCell.font = { size: 16, bold: true };
    
    const dateCell = worksheet.getCell('A2');
    dateCell.value = `Generated: ${new Date().toLocaleString()}`;
    
    let row = 4;
    for (const [key, value] of Object.entries(data)) {
      if (typeof value !== 'object') {
        const keyCell = worksheet.getCell(`A${row}`);
        keyCell.value = key;
        const valueCell = worksheet.getCell(`B${row}`);
        valueCell.value = String(value);
        row++;
      } else if (Array.isArray(value) && value.length > 0) {
        const keyCell = worksheet.getCell(`A${row}`);
        keyCell.value = key;
        row++;
        for (const item of value.slice(0, 20)) {
          const itemCell = worksheet.getCell(`B${row}`);
          itemCell.value = JSON.stringify(item);
          row++;
        }
      }
    }
    
    const filepath = path.join(this.reportsDir, `${filename}.xlsx`);
    await workbook.xlsx.writeFile(filepath);
    const stats = fs.statSync(filepath);
    
    return { url: `/uploads/reports/${filename}.xlsx`, size: stats.size };
  }

  private async generateCsvFile(filename: string, report: Report, data: any): Promise<{ url: string; size: number }> {
    const filepath = path.join(this.reportsDir, `${filename}.csv`);
    const csvContent = `Report Name,Generated At,Data\n"${report.name}","${new Date().toISOString()}","${JSON.stringify(data).replace(/"/g, '""')}"`;
    fs.writeFileSync(filepath, csvContent);
    const stats = fs.statSync(filepath);
    
    return { url: `/uploads/reports/${filename}.csv`, size: stats.size };
  }

  private async generatePdfFile(filename: string, report: Report, data: any): Promise<{ url: string; size: number }> {
    const filepath = path.join(this.reportsDir, `${filename}.pdf`);
    const doc = new PDFDocument({ margin: 50 });
    const stream = fs.createWriteStream(filepath);
    
    doc.pipe(stream);
    
    // Title
    doc.fontSize(20).text(report.name, { align: 'center' });
    doc.moveDown();
    
    // Metadata
    doc.fontSize(12).text(`Generated: ${new Date().toLocaleString()}`);
    doc.fontSize(12).text(`Type: ${report.type}`);
    doc.fontSize(12).text(`Format: ${report.format}`);
    doc.moveDown();
    
    // Summary
    doc.fontSize(14).text('Summary', { underline: true });
    doc.moveDown();
    
    for (const [key, value] of Object.entries(data)) {
      if (typeof value !== 'object') {
        doc.fontSize(12).text(`${key}: ${value}`);
      } else if (Array.isArray(value)) {
        doc.fontSize(12).text(`${key}: (${value.length} items)`);
        doc.fontSize(10);
        for (const item of value.slice(0, 10)) {
          doc.text(`  • ${JSON.stringify(item).substring(0, 100)}`);
        }
        if (value.length > 10) {
          doc.text(`  ... and ${value.length - 10} more`);
        }
      }
      doc.moveDown(0.5);
    }
    
    doc.end();
    
    return new Promise((resolve) => {
      stream.on('finish', () => {
        const stats = fs.statSync(filepath);
        resolve({ url: `/uploads/reports/${filename}.pdf`, size: stats.size });
      });
    });
  }

  async findAll(page: number = 1, limit: number = 20): Promise<{ items: Report[]; total: number; page: number; limit: number }> {
    const [items, total] = await this.reportRepository.findAndCount({
      relations: ['generator'],
      order: { createdAt: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });
    
    return { items, total, page, limit };
  }

  async findOne(id: number): Promise<Report> {
    const report = await this.reportRepository.findOne({
      where: { id },
      relations: ['generator'],
    });
    
    if (!report) {
      throw new NotFoundException(`Report with ID ${id} not found`);
    }
    
    return report;
  }

  async update(id: number, dto: Partial<CreateReportDto>): Promise<Report> {
    const report = await this.findOne(id);
    Object.assign(report, dto);
    return this.reportRepository.save(report);
  }

  async delete(id: number): Promise<void> {
    const report = await this.findOne(id);
    
    if (report.fileUrl) {
      const filepath = path.join(process.cwd(), report.fileUrl);
      if (fs.existsSync(filepath)) {
        fs.unlinkSync(filepath);
      }
    }
    
    await this.reportRepository.delete(id);
    this.logger.log(`🗑️ Report deleted: ${report.name} (ID: ${id})`);
  }

  async downloadReport(id: number): Promise<{ filepath: string; filename: string }> {
    const report = await this.findOne(id);
    
    if (!report.fileUrl || report.status !== ReportStatus.COMPLETED) {
      throw new BadRequestException('Report file not available');
    }
    
    const filepath = path.join(process.cwd(), report.fileUrl);
    if (!fs.existsSync(filepath)) {
      throw new NotFoundException('Report file not found');
    }
    
    report.downloadCount += 1;
    await this.reportRepository.save(report);
    
    const filename = path.basename(filepath);
    return { filepath, filename };
  }
}