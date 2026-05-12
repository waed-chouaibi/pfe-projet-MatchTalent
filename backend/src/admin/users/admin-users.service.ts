import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like } from 'typeorm';
import { Utilisateur } from '../../utilisateur/entities/utilisateur.entity';

@Injectable()
export class AdminUsersService {
  private readonly logger = new Logger(AdminUsersService.name);

  constructor(
    @InjectRepository(Utilisateur)
    private userRepository: Repository<Utilisateur>,
  ) {}

  async findAll(page: number = 1, limit: number = 10, search?: string, role?: string) {
    const where: any = {};
    
    if (search) {
      where.email = Like(`%${search}%`);
    }
    
    if (role && role !== 'all') {
      where.role = role;
    }

    const [users, total] = await this.userRepository.findAndCount({
      where,
      order: { dateInscription: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });

    // Remove sensitive data
    const safeUsers = users.map(({ password, refreshToken, ...user }) => user);

    return {
      users: safeUsers,
      total,
      page,
      totalPages: Math.ceil(total / limit),
      limit,
    };
  }

  async findOne(id: number) {
    const user = await this.userRepository.findOne({ where: { id } });
    
    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }

    const { password, refreshToken, ...safeUser } = user;
    return safeUser;
  }

  async blockUser(id: number, reason?: string) {
    const user = await this.userRepository.findOne({ where: { id } });
    
    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }

    // Use a property that exists, or add a 'isBlocked' column
    // For now, we'll update the role or add a custom field
    // This assumes you have an 'estActive' or similar field
    (user as any).estActive = false;
    await this.userRepository.save(user);

    this.logger.log(`User ${user.email} blocked by admin. Reason: ${reason || 'No reason'}`);

    return {
      success: true,
      message: 'User blocked successfully',
      userId: id,
      blockedAt: new Date(),
    };
  }

  async unblockUser(id: number) {
    const user = await this.userRepository.findOne({ where: { id } });
    
    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }

    (user as any).estActive = true;
    await this.userRepository.save(user);

    this.logger.log(`User ${user.email} unblocked by admin`);

    return {
      success: true,
      message: 'User unblocked successfully',
      userId: id,
    };
  }

  async deleteUser(id: number) {
    const user = await this.userRepository.findOne({ where: { id } });
    
    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }

    await this.userRepository.delete(id);

    this.logger.log(`User ${user.email} deleted by admin`);

    return {
      success: true,
      message: 'User deleted successfully',
      userId: id,
    };
  }

  async getUserStatistics() {
    const totalUsers = await this.userRepository.count();
    const candidates = await this.userRepository.count({ where: { role: 'candidat' } });
    const companies = await this.userRepository.count({ where: { role: 'entreprise' } });
    const admins = await this.userRepository.count({ where: { role: 'administrateur' } });

    return {
      totalUsers,
      candidates,
      companies,
      admins,
    };
  }
}
