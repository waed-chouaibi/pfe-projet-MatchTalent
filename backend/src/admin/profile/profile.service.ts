// backend/src/admin/profile/profile.service.ts

import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Administrateur } from '../../administrateur/entities/administrateur.entity';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class ProfileService {
  private readonly logger = new Logger(ProfileService.name);

  constructor(
    @InjectRepository(Administrateur)
    private adminRepository: Repository<Administrateur>,
  ) {}

  async getProfile(userId: number) {
    this.logger.log(`Fetching profile for user ID: ${userId}`);
    
    const admin = await this.adminRepository.findOne({
      where: { id: userId },
    });

    if (!admin) {
      this.logger.error(`Admin with ID ${userId} not found`);
      throw new NotFoundException('Admin not found');
    }

    this.logger.log(`Profile found for: ${admin.email}`);
    
    return {
      id: admin.id,
      firstName: admin.prenom,
      lastName: admin.nom,
      email: admin.email,
      phone: admin.telephone || '',
      role: admin.role,
      adminRole: admin.adminRole,
      createdAt: admin.dateInscription,
    };
  }

  async updateProfile(userId: number, updateData: any) {
    this.logger.log(`Updating profile for user ID: ${userId}`);
    
    const admin = await this.adminRepository.findOne({
      where: { id: userId },
    });

    if (!admin) {
      throw new NotFoundException('Admin not found');
    }

    if (updateData.nom) admin.nom = updateData.nom;
    if (updateData.prenom) admin.prenom = updateData.prenom;
    if (updateData.email) admin.email = updateData.email;
    if (updateData.telephone) admin.telephone = updateData.telephone;

    await this.adminRepository.save(admin);
    this.logger.log(`Profile updated for: ${admin.email}`);

    return {
      id: admin.id,
      firstName: admin.prenom,
      lastName: admin.nom,
      email: admin.email,
      phone: admin.telephone,
    };
  }

  async updatePassword(userId: number, passwordData: { currentPassword: string; newPassword: string }) {
    this.logger.log(`Changing password for user ID: ${userId}`);
    
    const admin = await this.adminRepository.findOne({
      where: { id: userId },
    });

    if (!admin) {
      throw new NotFoundException('Admin not found');
    }

    // Verify current password
    const isPasswordValid = await bcrypt.compare(passwordData.currentPassword, admin.password);
    if (!isPasswordValid) {
      this.logger.error('Current password is incorrect');
      throw new Error('Current password is incorrect');
    }

    // Check if new password is different
    const isSamePassword = await bcrypt.compare(passwordData.newPassword, admin.password);
    if (isSamePassword) {
      throw new Error('New password must be different from current password');
    }

    // Hash and save new password
    admin.password = await bcrypt.hash(passwordData.newPassword, 10);
    await this.adminRepository.save(admin);
    
    this.logger.log(`Password changed successfully for: ${admin.email}`);

    return { success: true, message: 'Password updated successfully' };
  }
}