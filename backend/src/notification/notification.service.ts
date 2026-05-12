// notification.service.ts
import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateNotificationDto } from './dto/create-notification.dto';
import { UpdateNotificationDto } from './dto/update-notification.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { DeepPartial, Repository } from 'typeorm';
import { Notification } from './entities/notification.entity';
import { Entreprise } from '../entreprise/entities/entreprise.entity';
import { Candidat } from '../candidat/entities/candidat.entity';

@Injectable()
export class NotificationService {
  constructor(
    @InjectRepository(Notification) private notificationRepository: Repository<Notification>,
    @InjectRepository(Entreprise)   private entrepriseRepository:   Repository<Entreprise>,
    @InjectRepository(Candidat)     private candidatRepository:     Repository<Candidat>,
  ) {}

  // ── Create ────────────────────────────────────────────────────────────────
  async create(createNotificationDto: CreateNotificationDto): Promise<Notification> {
    const payload: Partial<Notification> = { ...createNotificationDto } as any;

    if (createNotificationDto.entreprise) {
      const entreprise = await this.entrepriseRepository.findOne({
        where: { id: createNotificationDto.entreprise },
      });
      if (!entreprise) throw new NotFoundException('entreprise not found');
      payload.entreprise = entreprise;
    }

    if (createNotificationDto.candidat) {
      const candidat = await this.candidatRepository.findOne({
        where: { id: createNotificationDto.candidat },
      });
      if (!candidat) throw new NotFoundException('candidat not found');
      payload.candidat = candidat;
    }

    const newNotification = this.notificationRepository.create(payload);
    return this.notificationRepository.save(newNotification);
  }

  // ── Find all ──────────────────────────────────────────────────────────────
  async findAll(): Promise<Notification[]> {
    return this.notificationRepository.find({
      relations: ['entreprise', 'candidat'],
      order: { dateEnvoi: 'DESC' },
    });
  }

  // ── Find all for a specific entreprise ───────────────────────────────────
  async findByEntreprise(entrepriseId: number): Promise<Notification[]> {
    return this.notificationRepository.find({
      where: { entreprise: { id: entrepriseId } },
      relations: ['entreprise'],
      order: { dateEnvoi: 'DESC' },
    });
  }

  // ── Find all for a specific candidat ─────────────────────────────────────
  async findByCandidat(candidatId: number): Promise<Notification[]> {
    return this.notificationRepository.find({
      where: { candidat: { id: candidatId } },
      relations: ['candidat'],
      order: { dateEnvoi: 'DESC' },
    });
  }

  // ── Unread count ──────────────────────────────────────────────────────────
  async getUnreadCount(userId: number, role: 'candidat' | 'entreprise'): Promise<number> {
    const where: any = { lu: false };
    if (role === 'entreprise') {
      where.entreprise = { id: userId };
    } else {
      where.candidat = { id: userId };
    }
    return this.notificationRepository.count({ where });
  }

  // ── Find one ──────────────────────────────────────────────────────────────
  async findOne(id: number): Promise<Notification> {
    const notification = await this.notificationRepository.findOne({
      where: { id },
      relations: ['entreprise', 'candidat'],
    });
    if (!notification) throw new NotFoundException(`Notification #${id} not found`);
    return notification;
  }

  // ── Mark as read ──────────────────────────────────────────────────────────
  async markAsRead(id: number): Promise<Notification> {
    const notification = await this.findOne(id);
    notification.lu = true;
    return this.notificationRepository.save(notification);
  }

  // ── Mark all as read (for a user) ─────────────────────────────────────────
  async markAllAsRead(userId: number, role: 'candidat' | 'entreprise'): Promise<void> {
    const where: any = { lu: false };
    if (role === 'entreprise') {
      where.entreprise = { id: userId };
    } else {
      where.candidat = { id: userId };
    }
    await this.notificationRepository.update(where, { lu: true });
  }

  // ── Update ────────────────────────────────────────────────────────────────
  async update(id: number, updateNotificationDto: UpdateNotificationDto): Promise<Notification> {
    const updateNotification = await this.notificationRepository.preload({
      ...(updateNotificationDto as DeepPartial<Notification>),
      id,
    });
    if (!updateNotification) throw new NotFoundException(`Notification #${id} not found`);
    return this.notificationRepository.save(updateNotification);
  }

  // ── Remove one ────────────────────────────────────────────────────────────
  async remove(id: number): Promise<number> {
    const notification = await this.notificationRepository.findOneBy({ id });
    if (!notification) throw new NotFoundException(`Notification #${id} not found`);
    await this.notificationRepository.delete(id);
    return id;
  }

  // ── Remove all for a user ─────────────────────────────────────────────────
  async removeAllForUser(userId: number, role: 'candidat' | 'entreprise'): Promise<void> {
    const where: any = {};
    if (role === 'entreprise') {
      where.entreprise = { id: userId };
    } else {
      where.candidat = { id: userId };
    }
    await this.notificationRepository.delete(where);
  }
}