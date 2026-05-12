// src/utilisateur/utilisateur.controller.ts - COMPLETE CORRECTED VERSION
import { Controller, Get, Post, Body, Patch, Param, Delete, HttpStatus, Res, UseGuards, Put, Query, Req } from '@nestjs/common';
import { UtilisateurService } from './utilisateur.service';
import { CreateUtilisateurDto } from './dto/create-utilisateur.dto';
import { UpdateUtilisateurDto } from './dto/update-utilisateur.dto';
import { UpdatePasswordDto } from './dto/update-password.dto';
import { AccessTokenGuard } from '../common/guards/accessToken.guard';
import { Response } from 'express';
import { Utilisateur } from './entities/utilisateur.entity';

interface CustomRequest extends Request {
    user: {
        sub: number;
        username: string;
        role?: string;
    };
}

@Controller('utilisateur')
export class UtilisateurController {
    constructor(private readonly utilisateurService: UtilisateurService) {}

    @Post()
    async create(@Body() createUtilisateurDto: CreateUtilisateurDto, @Res() response: Response) {
        try {
            const newuser = await this.utilisateurService.create(createUtilisateurDto);
            const { password, refreshToken, ...safeUser } = newuser;
            return response.status(HttpStatus.CREATED).json({
                success: true,
                message: "User created successfully",
                data: safeUser
            });
        } catch (error: any) {
            return response.status(HttpStatus.BAD_REQUEST).json({
                success: false,
                statusCode: 400,
                message: "Error creating user: " + error.message
            });
        }
    }

    @UseGuards(AccessTokenGuard)
    @Get()
    async findAll(@Res() response: Response) {
        try {
            const users = await this.utilisateurService.findAll();
            const safeUsers = users.map(({ password, refreshToken, ...rest }) => rest);
            return response.status(HttpStatus.OK).json({
                success: true,
                message: "All users retrieved successfully",
                data: safeUsers
            });
        } catch (error: any) {
            return response.status(HttpStatus.BAD_REQUEST).json({
                success: false,
                statusCode: 400,
                message: "Error: data not found - " + error.message
            });
        }
    }

    @UseGuards(AccessTokenGuard)
    @Get('search')
    async searchByEmail(@Query('email') email: string, @Res() response: Response) {
        try {
            if (!email) {
                return response.status(HttpStatus.BAD_REQUEST).json({
                    success: false,
                    error: 'Email parameter is required'
                });
            }

            const user = await this.utilisateurService.findByEmail(email);
            
            if (!user) {
                return response.status(HttpStatus.NOT_FOUND).json({
                    success: false,
                    error: 'User not found'
                });
            }

            const { password, refreshToken, ...safeUser } = user;

            return response.status(HttpStatus.OK).json({
                success: true,
                data: {
                    id: safeUser.id,
                    email: safeUser.email,
                    name: `${safeUser.prenom || ''} ${safeUser.nom || ''}`.trim() || safeUser.email,
                    role: safeUser.role,
                    nom: safeUser.nom,
                    prenom: safeUser.prenom,
                    telephone: safeUser.telephone,
                    ville: safeUser.ville,
                    country: safeUser.country,
                    latitude: safeUser.latitude,
                    longitude: safeUser.longitude,
                }
            });
        } catch (error: any) {
            return response.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
                success: false,
                error: error.message || 'Failed to search user'
            });
        }
    }

    @UseGuards(AccessTokenGuard)
    @Get('role/:role')
    async findByRole(@Param('role') role: string, @Res() response: Response) {
        try {
            const users = await this.utilisateurService.findByRole(role);
            const safeUsers = users.map(({ password, refreshToken, ...rest }) => rest);
            return response.status(HttpStatus.OK).json({
                success: true,
                message: `Users with role ${role} retrieved successfully`,
                data: safeUsers
            });
        } catch (error: any) {
            return response.status(HttpStatus.BAD_REQUEST).json({
                success: false,
                message: error.message
            });
        }
    }

    @UseGuards(AccessTokenGuard)
    @Get(':id')
    async findOne(@Param('id') id: number, @Res() response: Response) {
        try {
            const user = await this.utilisateurService.findOne(id);
            const { password, refreshToken, ...safeUser } = user;
            return response.status(HttpStatus.OK).json({
                success: true,
                message: "User retrieved successfully",
                data: safeUser
            });
        } catch (error: any) {
            return response.status(HttpStatus.NOT_FOUND).json({
                success: false,
                statusCode: 404,
                message: "Error: user not found - " + error.message
            });
        }
    }

    @UseGuards(AccessTokenGuard)
    @Patch(':id')
    async update(@Param('id') id: number, @Body() updateUtilisateurDto: UpdateUtilisateurDto, @Req() req: CustomRequest, @Res() response: Response) {
        try {
            if (req.user.sub !== id) {
                return response.status(HttpStatus.FORBIDDEN).json({
                    success: false,
                    message: "You can only update your own profile"
                });
            }

            const user = await this.utilisateurService.update(id, updateUtilisateurDto);
            const { password, refreshToken, ...safeUser } = user;
            
            return response.status(HttpStatus.OK).json({
                success: true,
                message: "User updated successfully",
                data: safeUser
            });
        } catch (error: any) {
            return response.status(HttpStatus.BAD_REQUEST).json({
                success: false,
                statusCode: 400,
                message: "Error: user not found - " + error.message
            });
        }
    }

    @UseGuards(AccessTokenGuard)
    @Put('update-password')
    async updatePassword(
        @Body() updatePasswordDto: UpdatePasswordDto,
        @Req() req: CustomRequest,
        @Res() response: Response
    ) {
        try {
            const userId = req.user.sub;
            
            const result = await this.utilisateurService.updatePassword(
                userId,
                updatePasswordDto.oldPassword,
                updatePasswordDto.newPassword
            );
            
            return response.status(HttpStatus.OK).json({
                success: true,
                message: result.message
            });
        } catch (error: any) {
            let statusCode = HttpStatus.INTERNAL_SERVER_ERROR;
            let message = "Failed to update password";
            
            if (error.message?.includes('Current password is incorrect')) {
                statusCode = HttpStatus.UNAUTHORIZED;
                message = error.message;
            } else if (error.message?.includes('must be different')) {
                statusCode = HttpStatus.BAD_REQUEST;
                message = error.message;
            } else if (error.message?.includes('not found')) {
                statusCode = HttpStatus.NOT_FOUND;
                message = error.message;
            }
            
            return response.status(statusCode).json({
                success: false,
                message: message
            });
        }
    }

    @UseGuards(AccessTokenGuard)
    @Put('update-password/:id')
    async updatePasswordWithId(
        @Param('id') id: number,
        @Body() updatePasswordDto: UpdatePasswordDto,
        @Req() req: CustomRequest,
        @Res() response: Response
    ) {
        try {
            if (req.user.sub !== id) {
                return response.status(HttpStatus.FORBIDDEN).json({
                    success: false,
                    message: "You can only update your own password"
                });
            }

            const result = await this.utilisateurService.updatePassword(
                id,
                updatePasswordDto.oldPassword,
                updatePasswordDto.newPassword
            );
            
            return response.status(HttpStatus.OK).json({
                success: true,
                message: result.message
            });
        } catch (error: any) {
            let statusCode = HttpStatus.INTERNAL_SERVER_ERROR;
            let message = "Failed to update password";
            
            if (error.message?.includes('Current password is incorrect')) {
                statusCode = HttpStatus.UNAUTHORIZED;
                message = error.message;
            } else if (error.message?.includes('must be different')) {
                statusCode = HttpStatus.BAD_REQUEST;
                message = error.message;
            } else if (error.message?.includes('not found')) {
                statusCode = HttpStatus.NOT_FOUND;
                message = error.message;
            }
            
            return response.status(statusCode).json({
                success: false,
                message: message
            });
        }
    }

    @UseGuards(AccessTokenGuard)
    @Delete(':id')
    async remove(@Param('id') id: number, @Req() req: CustomRequest, @Res() response: Response) {
        try {
            if (req.user.sub !== id) {
                return response.status(HttpStatus.FORBIDDEN).json({
                    success: false,
                    message: "You can only delete your own account"
                });
            }

            const result = await this.utilisateurService.remove(id);
            return response.status(HttpStatus.OK).json({
                success: true,
                message: result.message,
                id: result.id
            });
        } catch (error: any) {
            return response.status(HttpStatus.BAD_REQUEST).json({
                success: false,
                statusCode: 400,
                message: "Error: user not found - " + error.message
            });
        }
    }

    @UseGuards(AccessTokenGuard)
    @Get('check/email')
    async checkEmailExists(@Query('email') email: string, @Res() response: Response) {
        try {
            const exists = await this.utilisateurService.emailExists(email);
            return response.status(HttpStatus.OK).json({
                success: true,
                exists: exists,
                message: exists ? 'Email already exists' : 'Email is available'
            });
        } catch (error: any) {
            return response.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
                success: false,
                message: error.message
            });
        }
    }

    // ==================== FIX USER ROLE ENDPOINT ====================
    @UseGuards(AccessTokenGuard)
    @Patch('fix-role')
    async fixUserRole(@Body() body: { email: string; role: string }, @Res() response: Response) {
        try {
            if (!body.email || !body.role) {
                return response.status(HttpStatus.BAD_REQUEST).json({
                    success: false,
                    message: 'Email and role are required'
                });
            }

            const user = await this.utilisateurService.findByEmail(body.email);
            if (!user) {
                return response.status(HttpStatus.NOT_FOUND).json({
                    success: false,
                    message: 'User not found'
                });
            }

            const oldRole = user.role;
            user.role = body.role;
            await this.utilisateurService.saveUser(user);

            console.log(`✅ Fixed role for ${body.email}: ${oldRole} -> ${user.role}`);

            return response.status(HttpStatus.OK).json({
                success: true,
                message: `Role changed from ${oldRole} to ${body.role}`,
                data: {
                    id: user.id,
                    email: user.email,
                    oldRole: oldRole,
                    newRole: user.role
                }
            });
        } catch (error: any) {
            return response.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
                success: false,
                message: error.message
            });
        }
    }

    // ==================== TEMPORARY FIX ENDPOINT ====================
    @UseGuards(AccessTokenGuard)
    @Get('fix-duplicates')
    async fixDuplicateEmails(@Res() response: Response) {
        try {
            const users: Utilisateur[] = await this.utilisateurService.findAll();
            
            const emailMap = new Map<string, Utilisateur>();
            const duplicatesToDelete: Utilisateur[] = [];
            const keptUsers: Utilisateur[] = [];
            
            for (const user of users) {
                if (emailMap.has(user.email)) {
                    duplicatesToDelete.push(user);
                    console.log(`⚠️ Duplicate found: ${user.email} (ID: ${user.id})`);
                } else {
                    emailMap.set(user.email, user);
                    keptUsers.push(user);
                }
            }
            
            for (const user of duplicatesToDelete) {
                await this.utilisateurService.remove(user.id);
                console.log(`🗑️ Deleted duplicate: ${user.email} (ID: ${user.id})`);
            }
            
            return response.status(HttpStatus.OK).json({
                success: true,
                message: `Fix completed. Deleted ${duplicatesToDelete.length} duplicate users.`,
                deletedCount: duplicatesToDelete.length,
                keptUsersCount: keptUsers.length
            });
        } catch (error: any) {
            console.error('Error fixing duplicates:', error.message);
            return response.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
                success: false,
                message: error.message
            });
        }
    }
}

