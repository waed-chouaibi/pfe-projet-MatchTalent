import { Controller, Get, Post, Body, Patch, Param, Delete, Res, HttpStatus, UseGuards, Req } from '@nestjs/common';
import { ConversationService } from './conversation.service';
import { CreateConversationDto } from './dto/create-conversation.dto';
import { UpdateConversationDto } from './dto/update-conversation.dto';
import { AccessTokenGuard } from '../common/guards/accessToken.guard';
import { Response, Request } from 'express';

interface CustomRequest extends Request {
    user: {
        sub: number;
        username: string;
        role?: string;
    };
}

@Controller('conversation')
@UseGuards(AccessTokenGuard)
export class ConversationController {
    constructor(private readonly conversationService: ConversationService) {}

    @Post()
    async create(@Body() createConversationDto: CreateConversationDto, @Res() response: Response) {
        try {
            const newConversation = await this.conversationService.create(createConversationDto);
            return response.status(HttpStatus.CREATED).json({
                success: true,
                message: "Conversation created successfully",
                data: newConversation
            });
        } catch (error: any) {
            return response.status(HttpStatus.BAD_REQUEST).json({
                success: false,
                error: error.message
            });
        }
    }

    @Get('my')
    async getUserConversations(@Req() req: CustomRequest, @Res() response: Response) {
        try {
            const conversations = await this.conversationService.getUserConversations(req.user.sub);
            return response.status(HttpStatus.OK).json({
                success: true,
                data: conversations
            });
        } catch (error: any) {
            return response.status(HttpStatus.BAD_REQUEST).json({
                success: false,
                error: error.message,
                data: []
            });
        }
    }

    @Get(':id')
    async findOne(@Param('id') id: number, @Res() response: Response) {
        try {
            const conversation = await this.conversationService.findOne(id);
            return response.status(HttpStatus.OK).json({
                success: true,
                data: conversation
            });
        } catch (error: any) {
            return response.status(HttpStatus.NOT_FOUND).json({
                success: false,
                error: error.message
            });
        }
    }

    @Patch(':id')
    async update(@Param('id') id: number, @Body() updateConversationDto: UpdateConversationDto, @Res() response: Response) {
        try {
            const conversation = await this.conversationService.update(id, updateConversationDto);
            return response.status(HttpStatus.OK).json({
                success: true,
                data: conversation
            });
        } catch (error: any) {
            return response.status(HttpStatus.BAD_REQUEST).json({
                success: false,
                error: error.message
            });
        }
    }

    @Delete(':id')
    async remove(@Param('id') id: number, @Res() response: Response) {
        try {
            await this.conversationService.remove(id);
            return response.status(HttpStatus.OK).json({
                success: true,
                message: "Conversation removed successfully"
            });
        } catch (error: any) {
            return response.status(HttpStatus.BAD_REQUEST).json({
                success: false,
                error: error.message
            });
        }
    }
}