// src/candidat/candidat.service.ts - CORRECTED
import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateCandidatDto } from './dto/create-candidat.dto';
import { UpdateCandidatDto } from './dto/update-candidat.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Candidat } from './entities/candidat.entity';
import { DeepPartial, Repository } from 'typeorm';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class CandidatService {
  constructor(
    @InjectRepository(Candidat) private candidatRepository: Repository<Candidat>
  ) {}
  
  async create(createCandidatDto: CreateCandidatDto): Promise<Candidat> {
    // ✅ Ensure dateInscription exists
    if (!createCandidatDto.dateInscription) {
      createCandidatDto.dateInscription = new Date();
    }
    
    // Hash the password
    const hashedPassword = await bcrypt.hash(createCandidatDto.password, 10);
    
    const newCandidatData = {
      ...createCandidatDto,
      password: hashedPassword,
      role: "candidate"
    };
    
    const newCandidat = this.candidatRepository.create(newCandidatData as DeepPartial<Candidat>);
    return this.candidatRepository.save(newCandidat);
  }

  async findAll(): Promise<Candidat[]> {
    const candidat = await this.candidatRepository.find();
    if (candidat.length === 0) {
      throw new NotFoundException("data not found");
    }
    return candidat;
  }

  async findOne(id: number): Promise<Candidat> {
    const candidat = await this.candidatRepository.findOneBy({ id });
    if (!candidat) {
      throw new NotFoundException("user not found");
    }
    return candidat;
  }

  async update(id: number, updateCandidatDto: UpdateCandidatDto): Promise<Candidat> {
    // If password is being updated, hash it
    if (updateCandidatDto.password) {
      updateCandidatDto.password = await bcrypt.hash(updateCandidatDto.password, 10);
    }
    
    const updateCandidat = await this.candidatRepository.preload({
      id,
      ...updateCandidatDto
    } as DeepPartial<Candidat>);
    
    if (!updateCandidat) {
      throw new NotFoundException(`Cannot update candidate #${id}`);
    }
    return this.candidatRepository.save(updateCandidat);
  }

  async remove(id: number) {
    const candidat = await this.candidatRepository.findOneBy({ id });
    if (!candidat) {
      throw new NotFoundException("user not found");
    }
    await this.candidatRepository.delete(id);
    return id;
  }
}