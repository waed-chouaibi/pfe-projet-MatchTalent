import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, IsNull } from 'typeorm';
import { CreateRecentlyviweDto } from './dto/create-recentlyviwe.dto';
import { UpdateRecentlyviweDto } from './dto/update-recentlyviwe.dto';
import { Recentlyviwe } from './entities/recentlyviwe.entity';

@Injectable()
export class RecentlyviwesService {
  constructor(
    @InjectRepository(Recentlyviwe)
    private recentlyViewedRepository: Repository<Recentlyviwe>,
  ) {}

  async create(createRecentlyviweDto: CreateRecentlyviweDto, userId?: number) {
    // Check if job already exists in recently viewed
    const whereCondition: any = {
      jobId: createRecentlyviweDto.jobId,
    };
    
    if (userId) {
      whereCondition.userId = userId;
    } else {
      whereCondition.userId = IsNull();
    }

    const existing = await this.recentlyViewedRepository.findOne({
      where: whereCondition,
    });

    if (existing) {
      // Update the viewedAt timestamp
      existing.viewedAt = new Date();
      return this.recentlyViewedRepository.save(existing);
    }

    // Create new entry
    const newEntry = this.recentlyViewedRepository.create({
      jobId: createRecentlyviweDto.jobId,
      title: createRecentlyviweDto.title,
      company: createRecentlyviweDto.company,
      location: createRecentlyviweDto.location,
      type: createRecentlyviweDto.type,
      salary: createRecentlyviweDto.salary,
      logo: createRecentlyviweDto.logo,
      userId: userId || null,
      viewedAt: new Date(),
    });
    
    return this.recentlyViewedRepository.save(newEntry);
  }

  async findAll(userId?: number) {
    const whereCondition: any = {};
    
    if (userId) {
      whereCondition.userId = userId;
    } else {
      whereCondition.userId = IsNull();
    }
    
    const items = await this.recentlyViewedRepository.find({
      where: whereCondition,
      order: { viewedAt: 'DESC' },
      take: 20, // Limit to last 20 viewed jobs
    });
    
    return items;
  }

  async findOne(id: number, userId?: number) {
    const whereCondition: any = { id };
    
    if (userId) {
      whereCondition.userId = userId;
    } else {
      whereCondition.userId = IsNull();
    }
    
    const item = await this.recentlyViewedRepository.findOne({
      where: whereCondition,
    });
    
    if (!item) {
      throw new NotFoundException(`Recently viewed item with ID ${id} not found`);
    }
    
    return item;
  }

  async update(id: number, updateRecentlyviweDto: UpdateRecentlyviweDto, userId?: number) {
    await this.findOne(id, userId);
    
    await this.recentlyViewedRepository.update(id, updateRecentlyviweDto);
    return this.findOne(id, userId);
  }

  async remove(id: number, userId?: number) {
    const item = await this.findOne(id, userId);
    return this.recentlyViewedRepository.remove(item);
  }

  async clearAll(userId?: number) {
    const whereCondition: any = {};
    
    if (userId) {
      whereCondition.userId = userId;
    } else {
      whereCondition.userId = IsNull();
    }
    
    return this.recentlyViewedRepository.delete(whereCondition);
  }
}