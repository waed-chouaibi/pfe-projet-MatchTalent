// src/entreprise/dto/response-company.dto.ts
import { Exclude, Expose } from 'class-transformer';

export class ResponseCompanyDto {
  @Expose()
  id!: number;

  @Expose()
  name!: string;

  @Expose()
  industry!: string;

  @Expose()
  size!: string;

  @Expose()
  location!: string;

  @Expose()
  description!: string;

  @Expose()
  logo!: string;

  @Expose()
  coverImage!: string;

  @Expose()
  website!: string;

  @Expose()
  linkedin!: string;

  @Expose()
  twitter!: string;

  @Expose()
  foundedYear!: number;

  @Expose()
  employeesCount!: string;

  @Expose()
  jobsCount!: number;

  @Expose()
  rating!: number;

  @Exclude()
  password!: string;

  @Exclude()
  email!: string;

  @Exclude()
  role!: string;

  constructor(partial: Partial<ResponseCompanyDto>) {
    Object.assign(this, partial);
  }
}