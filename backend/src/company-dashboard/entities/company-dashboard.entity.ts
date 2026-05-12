// company-dashboard/entities/company-dashboard.entity.ts
export class CompanyDashboard {
  id!: number;
  companyName!: string;
  email!: string;
  industry!: string;
  size!: string;
  location!: string;
  website!: string;
  createdAt!: Date;
  updatedAt!: Date;
}

export class CompanyDashboardJob {
  id!: number;
  companyId!: number;
  title!: string;
  description!: string;
  requirements!: string[];
  location!: string;
  salaryRange!: string;
  type!: string;
  status!: string;
  applicants!: number;
  views!: number;
  matchRate!: number;
  posted!: Date;
  createdAt!: Date;
  updatedAt!: Date;
}

export class CompanyDashboardStats {
  activeJobs!: number;
  totalApplicants!: number;
  profileViews!: number;
  avgMatchScore!: number;
}