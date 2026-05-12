import {
  Controller, Get, Post, Body, Patch, Param,
  Delete, Res, HttpStatus, UseGuards, Query, ParseIntPipe, Req,
} from '@nestjs/common';
import { NotificationService } from './notification.service';
import { CreateNotificationDto } from './dto/create-notification.dto';
import { UpdateNotificationDto } from './dto/update-notification.dto';
import { AccessTokenGuard } from '../common/guards/accessToken.guard';
import { Response } from 'express';

@Controller('notification')
export class NotificationController {
  constructor(private readonly notificationService: NotificationService) {}

  // ── Create ──────────────────────────────────────────────────────────────
  @Post()
  async create(
    @Body() createNotificationDto: CreateNotificationDto,
    @Res() response: Response,
  ) {
    try {
      const newNotification = await this.notificationService.create(createNotificationDto);
      return response.status(HttpStatus.CREATED).json({
        message: 'Notification created successfully',
        newNotification,
      });
    } catch (error: any) {
      return response.status(HttpStatus.BAD_REQUEST).json({
        statusCode: 400,
        message: 'Error creating notification: ' + error.message,
      });
    }
  }

  // ── Get all (admin) ─────────────────────────────────────────────────────
  @UseGuards(AccessTokenGuard)
  @Get()
  async findAll(@Res() response: Response) {
    try {
      const notifications = await this.notificationService.findAll();
      return response.status(HttpStatus.OK).json({
        message: 'All notifications retrieved successfully',
        notifications,
      });
    } catch (error: any) {
      return response.status(HttpStatus.BAD_REQUEST).json({
        statusCode: 400,
        message: 'Error retrieving notifications: ' + error.message,
      });
    }
  }

  // ── Get my notifications (for currently logged-in user) ─────────────────
  @UseGuards(AccessTokenGuard)
  @Get('me')
  async findMine(@Req() req: any, @Res() response: Response) {
    try {
      const userId = req.user?.id || req.user?.sub;
      const role = req.user?.role;
      
      const isEntreprise = role === 'entreprise' || role === 'company';
      const notifications = isEntreprise
        ? await this.notificationService.findByEntreprise(userId)
        : await this.notificationService.findByCandidat(userId);

      return response.status(HttpStatus.OK).json({
        message: 'Notifications retrieved successfully',
        notifications,
      });
    } catch (error: any) {
      return response.status(HttpStatus.BAD_REQUEST).json({
        statusCode: 400,
        message: 'Error retrieving notifications: ' + error.message,
      });
    }
  }

  // ── Unread count ────────────────────────────────────────────────────────
  @UseGuards(AccessTokenGuard)
  @Get('unread-count')
  async getUnreadCount(@Req() req: any, @Res() response: Response) {
    try {
      const userId = req.user?.id || req.user?.sub;
      const role = req.user?.role;
      const isEntreprise = role === 'entreprise' || role === 'company';
      
      const count = await this.notificationService.getUnreadCount(
        userId,
        isEntreprise ? 'entreprise' : 'candidat',
      );
      return response.status(HttpStatus.OK).json({ count });
    } catch (error: any) {
      return response.status(HttpStatus.BAD_REQUEST).json({
        statusCode: 400,
        message: 'Error counting unread: ' + error.message,
      });
    }
  }

  // ── By entreprise ───────────────────────────────────────────────────────
  @UseGuards(AccessTokenGuard)
  @Get('entreprise/:id')
  async findByEntreprise(
    @Param('id', ParseIntPipe) id: number,
    @Res() response: Response,
  ) {
    try {
      const notifications = await this.notificationService.findByEntreprise(id);
      return response.status(HttpStatus.OK).json({ notifications });
    } catch (error: any) {
      return response.status(HttpStatus.BAD_REQUEST).json({
        statusCode: 400,
        message: error.message,
      });
    }
  }

  // ── By candidat ─────────────────────────────────────────────────────────
  @UseGuards(AccessTokenGuard)
  @Get('candidat/:id')
  async findByCandidat(
    @Param('id', ParseIntPipe) id: number,
    @Res() response: Response,
  ) {
    try {
      const notifications = await this.notificationService.findByCandidat(id);
      return response.status(HttpStatus.OK).json({ notifications });
    } catch (error: any) {
      return response.status(HttpStatus.BAD_REQUEST).json({
        statusCode: 400,
        message: error.message,
      });
    }
  }

  // ── Get one ─────────────────────────────────────────────────────────────
  @UseGuards(AccessTokenGuard)
  @Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: number, @Res() response: Response) {
    try {
      const notification = await this.notificationService.findOne(id);
      return response.status(HttpStatus.OK).json({ notification });
    } catch (error: any) {
      return response.status(HttpStatus.NOT_FOUND).json({
        statusCode: 404,
        message: error.message,
      });
    }
  }

  // ── Mark one as read ────────────────────────────────────────────────────
  @UseGuards(AccessTokenGuard)
  @Patch(':id/read')
  async markAsRead(@Param('id', ParseIntPipe) id: number, @Res() response: Response) {
    try {
      const notification = await this.notificationService.markAsRead(id);
      return response.status(HttpStatus.OK).json({
        message: 'Notification marked as read',
        notification,
      });
    } catch (error: any) {
      return response.status(HttpStatus.BAD_REQUEST).json({
        statusCode: 400,
        message: error.message,
      });
    }
  }

  // ── Mark all as read ────────────────────────────────────────────────────
  @UseGuards(AccessTokenGuard)
  @Patch('read-all')
  async markAllAsRead(@Req() req: any, @Res() response: Response) {
    try {
      const userId = req.user?.id || req.user?.sub;
      const role = req.user?.role;
      const isEntreprise = role === 'entreprise' || role === 'company';
      
      await this.notificationService.markAllAsRead(
        userId,
        isEntreprise ? 'entreprise' : 'candidat',
      );
      return response.status(HttpStatus.OK).json({ message: 'All notifications marked as read' });
    } catch (error: any) {
      return response.status(HttpStatus.BAD_REQUEST).json({
        statusCode: 400,
        message: error.message,
      });
    }
  }

  // ── Update ──────────────────────────────────────────────────────────────
  @UseGuards(AccessTokenGuard)
  @Patch(':id')
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateNotificationDto: UpdateNotificationDto,
    @Res() response: Response,
  ) {
    try {
      const notification = await this.notificationService.update(id, updateNotificationDto);
      return response.status(HttpStatus.OK).json({
        message: 'Notification updated successfully',
        notification,
      });
    } catch (error: any) {
      return response.status(HttpStatus.BAD_REQUEST).json({
        statusCode: 400,
        message: error.message,
      });
    }
  }

  // ── Delete all for current user ─────────────────────────────────────────
  @UseGuards(AccessTokenGuard)
  @Delete('all')
  async removeAll(@Req() req: any, @Res() response: Response) {
    try {
      const userId = req.user?.id || req.user?.sub;
      const role = req.user?.role;
      const isEntreprise = role === 'entreprise' || role === 'company';
      
      await this.notificationService.removeAllForUser(
        userId,
        isEntreprise ? 'entreprise' : 'candidat',
      );
      return response.status(HttpStatus.OK).json({ message: 'All notifications deleted' });
    } catch (error: any) {
      return response.status(HttpStatus.BAD_REQUEST).json({
        statusCode: 400,
        message: error.message,
      });
    }
  }

  // ── Delete one ──────────────────────────────────────────────────────────
  @UseGuards(AccessTokenGuard)
  @Delete(':id')
  async remove(@Param('id', ParseIntPipe) id: number, @Res() response: Response) {
    try {
      const notification = await this.notificationService.remove(id);
      return response.status(HttpStatus.OK).json({
        message: 'Notification deleted successfully',
        notification,
      });
    } catch (error: any) {
      return response.status(HttpStatus.NOT_FOUND).json({
        statusCode: 404,
        message: error.message,
      });
    }
  }
}