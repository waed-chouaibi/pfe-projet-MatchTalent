// src/profile/profile.service.ts
import { Injectable, NotFoundException, ForbiddenException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Utilisateur } from '../utilisateur/entities/utilisateur.entity';
import { Candidat } from '../candidat/entities/candidat.entity';
import { Entreprise } from '../entreprise/entities/entreprise.entity';
import { Competence } from '../competence/entities/competence.entity';
import { Experience } from '../experience/entities/experience.entity';
import { Formation } from '../formation/entities/formation.entity';
import { Certification } from '../certification/entities/certification.entity';
import { UpdateCandidateProfileDto, SkillDto, ExperienceDto, EducationDto, CertificationDto } from './dto/update-candidate-profile.dto';
import { UpdateCompanyProfileDto } from './dto/update-company-profile.dto';

@Injectable()
export class ProfileService {
  private readonly logger = new Logger(ProfileService.name);

  constructor(
    @InjectRepository(Utilisateur)
    private utilisateurRepository: Repository<Utilisateur>,
    @InjectRepository(Candidat)
    private candidatRepository: Repository<Candidat>,
    @InjectRepository(Entreprise)
    private entrepriseRepository: Repository<Entreprise>,
    @InjectRepository(Competence)
    private competenceRepository: Repository<Competence>,
    @InjectRepository(Experience)
    private experienceRepository: Repository<Experience>,
    @InjectRepository(Formation)
    private formationRepository: Repository<Formation>,
    @InjectRepository(Certification)
    private certificationRepository: Repository<Certification>,
  ) {}

  async getProfile(userId: number, role: string): Promise<any> {
    this.logger.log(`Fetching profile for user ${userId} with role ${role}`);

    if (role === 'candidate' || role === 'candidat') {
      const candidate = await this.candidatRepository.findOne({
        where: { id: userId },
        relations: ['competence', 'experience', 'formartion', 'certification'],
      });

      if (!candidate) {
        throw new NotFoundException('Candidate profile not found');
      }

      return this.transformCandidateProfile(candidate);
    } 
    else if (role === 'company' || role === 'entreprise') {
      const company = await this.entrepriseRepository.findOne({
        where: { id: userId },
      });

      if (!company) {
        throw new NotFoundException('Company profile not found');
      }

      return this.transformCompanyProfile(company);
    }
    else {
      throw new ForbiddenException('Invalid user role');
    }
  }

  async updateCandidateProfile(userId: number, updateDto: UpdateCandidateProfileDto): Promise<any> {
    const candidate = await this.candidatRepository.findOne({
      where: { id: userId },
      relations: ['competence', 'experience', 'formartion', 'certification'],
    });

    if (!candidate) {
      throw new NotFoundException('Candidate profile not found');
    }

    // Update basic info
    Object.assign(candidate, {
      nom: updateDto.nom ?? candidate.nom,
      prenom: updateDto.prenom ?? candidate.prenom,
      email: updateDto.email ?? candidate.email,
      telephone: updateDto.telephone ?? candidate.telephone,
      ville: updateDto.ville ?? candidate.ville,
      country: updateDto.country ?? candidate.country,
      titre: updateDto.titre ?? candidate.titre,
      bio: updateDto.bio ?? candidate.bio,
      niveauEtudes: updateDto.niveauEtudes ?? candidate.niveauEtudes,
      anneeExperience: updateDto.anneeExperience ?? candidate.anneeExperience,
      website: updateDto.website ?? candidate.website,
      linkedin: updateDto.linkedin ?? candidate.linkedin,
      github: updateDto.github ?? candidate.github,
      imageURL: updateDto.imageURL ?? candidate.imageURL,
      coverImage: updateDto.coverImage ?? candidate.coverImage,
    });

    await this.candidatRepository.save(candidate);

    // Update skills
    if (updateDto.skills) {
      await this.updateSkills(candidate.id, updateDto.skills);
    }

    // Update experiences
    if (updateDto.experiences) {
      await this.updateExperiences(candidate.id, updateDto.experiences);
    }

    // Update education
    if (updateDto.education) {
      await this.updateEducation(candidate.id, updateDto.education);
    }

    // Update certifications
    if (updateDto.certifications) {
      await this.updateCertifications(candidate.id, updateDto.certifications);
    }

    // Return updated profile
    return this.getProfile(userId, 'candidate');
  }

  async updateCompanyProfile(userId: number, updateDto: UpdateCompanyProfileDto): Promise<any> {
    const company = await this.entrepriseRepository.findOne({
      where: { id: userId },
    });

    if (!company) {
      throw new NotFoundException('Company profile not found');
    }

    // Update basic info
    Object.assign(company, {
      nomEntreprise: updateDto.nomEntreprise ?? company.nomEntreprise,
      secteurActivite: updateDto.secteurActivite ?? company.secteurActivite,
      taille: updateDto.taille ?? company.taille,
      ville: updateDto.ville ?? company.ville,
      country: updateDto.country ?? company.country,
      description: updateDto.description ?? company.description,
      email: updateDto.email ?? company.email,
      telephone: updateDto.telephone ?? company.telephone,
      website: updateDto.website ?? company.website,
      linkedin: updateDto.linkedin ?? company.linkedin,
      twitter: updateDto.twitter ?? company.twitter,
      foundedYear: updateDto.foundedYear ?? company.foundedYear,
      employeesCount: updateDto.employeesCount ?? company.employeesCount,
      logo: updateDto.logo ?? company.logo,
      coverImage: updateDto.coverImage ?? company.coverImage,
    });

    await this.entrepriseRepository.save(company);

    return this.getProfile(userId, 'company');
  }

  private async updateSkills(candidateId: number, skillsDto: SkillDto[]) {
    await this.competenceRepository.delete({ candidat: { id: candidateId } });

    const skills = skillsDto.map(skill => 
      this.competenceRepository.create({
        nom: skill.nom,
        candidat: { id: candidateId },
      })
    );

    if (skills.length > 0) {
      await this.competenceRepository.save(skills);
    }
  }

  private async updateExperiences(candidateId: number, experiencesDto: ExperienceDto[]) {
    await this.experienceRepository.delete({ candidat: { id: candidateId } });

    for (const exp of experiencesDto) {
      const experienceData: any = {
        poste: exp.titre,
        entreprise: exp.entreprise,
        dateDebut: new Date(exp.dateDebut),
        description: exp.description,
        candidat: { id: candidateId },
      };
      
      if (exp.dateFin) {
        experienceData.dateFin = new Date(exp.dateFin);
      }
      
      const experience = this.experienceRepository.create(experienceData);
      await this.experienceRepository.save(experience);
    }
  }

  private async updateEducation(candidateId: number, educationDto: EducationDto[]) {
    await this.formationRepository.delete({ candidat: { id: candidateId } });

    for (const edu of educationDto) {
      const educationData: any = {
        diplome: edu.diplome,
        etablissement: edu.etablissement,
        year: edu.anneeObtention,
        candidat: { id: candidateId },
      };
      
      // Add description if it exists in the DTO
      if (edu.description) {
        educationData.description = edu.description;
      }
      
      const education = this.formationRepository.create(educationData);
      await this.formationRepository.save(education);
    }
  }

  private async updateCertifications(candidateId: number, certificationsDto: CertificationDto[]) {
    await this.certificationRepository.delete({ candidat: { id: candidateId } });

    const certifications = certificationsDto.map(cert =>
      this.certificationRepository.create({
        nom: cert.nom,
        organisme: cert.organisme,
        dateObtention: new Date(cert.dateObtention),
        candidat: { id: candidateId },
      })
    );

    if (certifications.length > 0) {
      await this.certificationRepository.save(certifications);
    }
  }

  private transformCandidateProfile(candidate: Candidat): any {
    return {
      id: candidate.id,
      email: candidate.email,
      nom: candidate.nom,
      prenom: candidate.prenom,
      telephone: candidate.telephone,
      role: 'candidate',
      ville: candidate.ville,
      country: candidate.country,
      titre: candidate.titre,
      bio: candidate.bio,
      niveauEtudes: candidate.niveauEtudes,
      anneeExperience: candidate.anneeExperience,
      imageURL: candidate.imageURL,
      coverImage: candidate.coverImage,
      website: candidate.website,
      linkedin: candidate.linkedin,
      github: candidate.github,
      skills: candidate.competence?.map(s => ({ id: s.id, nom: s.nom })) || [],
      experiences: candidate.experience?.map(e => ({
        id: e.id,
        titre: e.poste,
        entreprise: e.entreprise,
        dateDebut: e.dateDebut,
        dateFin: e.dateFin,
        description: e.description,
      })) || [],
      education: candidate.formartion?.map(f => ({
        id: f.id,
        diplome: (f as any).diplome,
        etablissement: (f as any).etablissement,
        anneeObtention: (f as any).year,
        description: (f as any).description,
      })) || [],
      certifications: candidate.certification?.map(c => ({
        id: c.id,
        nom: c.nom,
        organisme: c.organisme,
        dateObtention: c.dateObtention,
      })) || [],
      createdAt: candidate.dateInscription,
      updatedAt: new Date(),
    };
  }

  private transformCompanyProfile(company: Entreprise): any {
    return {
      id: company.id,
      email: company.email,
      nom: company.nom,
      prenom: company.prenom,
      telephone: company.telephone,
      role: 'company',
      ville: company.ville,
      country: company.country,
      nomEntreprise: company.nomEntreprise,
      secteurActivite: company.secteurActivite,
      taille: company.taille,
      description: company.description,
      logo: company.logo,
      coverImage: company.coverImage,
      website: company.website,
      linkedin: company.linkedin,
      twitter: company.twitter,
      foundedYear: company.foundedYear,
      employeesCount: company.employeesCount,
      createdAt: company.dateInscription,
      updatedAt: new Date(),
    };
  }
}