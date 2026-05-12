// company-analytics/entities/company-analytic.entity.ts
export class CompanyAnalytic {
  id!: number;
  companyId!: number;
  metricType!: string;
  value!: number;
  period!: string;
  recordedAt!: Date;
}