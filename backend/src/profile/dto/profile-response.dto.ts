// src/profile/dto/profile-response.dto.ts
import { IsNumber, IsString, IsOptional, IsArray, IsBoolean } from 'class-validator';

export class ProfileResponseDto {
    success!: boolean;
    data!: {
        id: number;
        email: string;
        nom: string;
        prenom: string;
        telephone: string;
        role: string;
        ville?: string;
        country?: string;
        
        // Candidate specific
        titre?: string;
        bio?: string;
        niveauEtudes?: string;
        anneeExperience?: number;
        imageURL?: string;
        coverImage?: string;
        website?: string;
        linkedin?: string;
        github?: string;
        skills?: any[];
        experiences?: any[];
        education?: any[];
        certifications?: any[];
        
        // Company specific
        nomEntreprise?: string;
        secteurActivite?: string;
        taille?: string;
        description?: string;
        logo?: string;
        twitter?: string;
        foundedYear?: number;
        employeesCount?: string;
        
        // Common
        createdAt: Date;
        updatedAt: Date;
    };
}