// src/utilisateur/utilisateur.service.ts
import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Utilisateur } from './entities/utilisateur.entity';
import { CreateUtilisateurDto } from './dto/create-utilisateur.dto';
import { UpdateUtilisateurDto } from './dto/update-utilisateur.dto';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class UtilisateurService {
  constructor(
    @InjectRepository(Utilisateur)
    private utilisateurRepository: Repository<Utilisateur>,
  ) {}

  async create(createUtilisateurDto: CreateUtilisateurDto): Promise<Utilisateur> {
    // Check if user already exists
    const existingUser = await this.findByEmail(createUtilisateurDto.email);
    if (existingUser) {
      throw new ConflictException('User with this email already exists');
    }

    // The password will be hashed by the @BeforeInsert hook in the entity
    const user = this.utilisateurRepository.create(createUtilisateurDto);
    return await this.utilisateurRepository.save(user);
  }

  async saveUser(user: Utilisateur): Promise<Utilisateur> {
    return await this.utilisateurRepository.save(user);
  }

  async findAll(): Promise<Utilisateur[]> {
    const users = await this.utilisateurRepository.find();
    if (users.length === 0) {
      throw new NotFoundException('No users found');
    }
    return users;
  }

  async findOne(id: number): Promise<Utilisateur> {
    const user = await this.utilisateurRepository.findOne({ where: { id } });
    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }
    return user;
  }

  async findByEmail(email: string): Promise<Utilisateur | null> {
    return await this.utilisateurRepository.findOne({ where: { email } });
  }

  async update(id: number, updateUtilisateurDto: UpdateUtilisateurDto): Promise<Utilisateur> {
    const user = await this.findOne(id);
    
    // If password is being updated, it will be hashed by the entity's @BeforeUpdate
    Object.assign(user, updateUtilisateurDto);
    
    return await this.utilisateurRepository.save(user);
  }

  async updatePassword(userId: number, oldPassword: string, newPassword: string): Promise<{ message: string }> {
    const user = await this.findOne(userId);
    
    // Verify old password
    const isPasswordValid = await bcrypt.compare(oldPassword, user.password);
    if (!isPasswordValid) {
      throw new BadRequestException('Current password is incorrect');
    }
    
    // Check if new password is different from old
    const isSamePassword = await bcrypt.compare(newPassword, user.password);
    if (isSamePassword) {
      throw new BadRequestException('New password must be different from current password');
    }
    
    // Update password (will be hashed by @BeforeUpdate)
    user.password = newPassword;
    await this.utilisateurRepository.save(user);
    
    return { message: 'Password updated successfully' };
  }

  async updateToken(id: number, token: string): Promise<void> {
    await this.utilisateurRepository.update(id, { refreshToken: token });
  }

  async remove(id: number): Promise<{ id: number; message: string }> {
    const user = await this.findOne(id);
    await this.utilisateurRepository.remove(user);
    return { id, message: 'User removed successfully' };
  }

  // Additional helper method to get user with role-specific data
  async findUserWithDetails(id: number): Promise<Utilisateur> {
    const user = await this.utilisateurRepository.findOne({
      where: { id },
      relations: [], // Add relations if needed (e.g., candidat, entreprise)
    });
    
    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }
    
    return user;
  }

  // Get users by role
  async findByRole(role: string): Promise<Utilisateur[]> {
    const users = await this.utilisateurRepository.find({
      where: { role },
    });
    
    return users;
  }

  // Check if email exists (without throwing error)
  async emailExists(email: string): Promise<boolean> {
    const user = await this.findByEmail(email);
    return !!user;
  }
}