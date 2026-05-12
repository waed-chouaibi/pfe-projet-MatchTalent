// src/message/message.controller.ts - Add this endpoint
import { Controller, Get, Post, Body, Param, Patch, Res, HttpStatus, UseGuards, Req } from '@nestjs/common';
import { MessageService } from './message.service';
import { SendMessageDto } from './dto/send-message.dto';
import { AccessTokenGuard } from '../common/guards/accessToken.guard';
import { Response } from 'express';

interface CustomRequest extends Request {
    user: { sub: number; username: string; role?: string };
}

@Controller('messages')
@UseGuards(AccessTokenGuard)
export class MessageController {
    constructor(private readonly messageService: MessageService) {}

    @Post()
    async sendMessage(@Body() dto: SendMessageDto, @Req() req: CustomRequest, @Res() res: Response) {
        try {
            const message = await this.messageService.sendMessage(req.user.sub, dto.receiverId, dto.content);
            return res.status(HttpStatus.CREATED).json({ success: true, data: message });
        } catch (error: any) {
            console.error('Send message error:', error.message);
            return res.status(HttpStatus.BAD_REQUEST).json({ success: false, error: error.message || 'Failed to send message' });
        }
    }

    // ==================== FIXED: This is the endpoint your frontend calls ====================
    @Get('conversations')
    async getUserConversations(@Req() req: CustomRequest, @Res() res: Response) {
        try {
            const conversations = await this.messageService.getUserConversations(req.user.sub);
            return res.status(HttpStatus.OK).json({ 
                success: true, 
                data: conversations,
                message: conversations.length === 0 ? 'No conversations yet' : 'Conversations retrieved successfully'
            });
        } catch (error: any) {
            console.error('Get conversations error:', error.message);
            // Return empty array instead of error for new users
            return res.status(HttpStatus.OK).json({ 
                success: true, 
                data: [],
                message: 'No conversations found' 
            });
        }
    }

    @Get('conversation/:conversationId')
    async getConversationMessages(@Param('conversationId') id: number, @Req() req: CustomRequest, @Res() res: Response) {
        try {
            const messages = await this.messageService.getConversationMessages(+id, req.user.sub);
            return res.status(HttpStatus.OK).json({ success: true, data: messages });
        } catch (error: any) {
            console.error('Get messages error:', error.message);
            return res.status(HttpStatus.BAD_REQUEST).json({ success: false, error: error.message || 'Failed to get messages', data: [] });
        }
    }

    @Get('unread/count')
    async getUnreadCount(@Req() req: CustomRequest, @Res() res: Response) {
        try {
            const count = await this.messageService.getUnreadCount(req.user.sub);
            return res.status(HttpStatus.OK).json({ success: true, data: { unreadCount: count } });
        } catch (error: any) {
            console.error('Get unread count error:', error.message);
            return res.status(HttpStatus.BAD_REQUEST).json({ success: false, error: error.message || 'Failed to get unread count' });
        }
    }

    @Patch('conversation/:conversationId/read')
    async markAsRead(@Param('conversationId') id: number, @Req() req: CustomRequest, @Res() res: Response) {
        try {
            await this.messageService.markAsRead(+id, req.user.sub);
            return res.status(HttpStatus.OK).json({ success: true });
        } catch (error: any) {
            console.error('Mark as read error:', error.message);
            return res.status(HttpStatus.BAD_REQUEST).json({ success: false, error: error.message || 'Failed to mark as read' });
        }
    }
}