// src/utils/jobMapper.js

/**
 * Format date to readable string
 */
const formatDate = (dateString) => {
  if (!dateString) return 'Recent';
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

/**
 * Format salary range
 */
const formatSalary = (salaireMin, salaireMax) => {
  if (!salaireMin && !salaireMax) return null;
  if (salaireMin && salaireMax && salaireMin > 0 && salaireMax > 0) {
    if (salaireMin >= 1000) {
      return `€${(salaireMin / 1000).toFixed(0)}k - €${(salaireMax / 1000).toFixed(0)}k`;
    }
    return `€${salaireMin.toLocaleString()} - €${salaireMax.toLocaleString()}`;
  }
  if (salaireMin && salaireMin > 0) {
    return salaireMin >= 1000 ? `From €${(salaireMin / 1000).toFixed(0)}k` : `From €${salaireMin.toLocaleString()}`;
  }
  if (salaireMax && salaireMax > 0) {
    return salaireMax >= 1000 ? `Up to €${(salaireMax / 1000).toFixed(0)}k` : `Up to €${salaireMax.toLocaleString()}`;
  }
  return null;
};

/**
 * Parse skills string to array
 */
const parseSkills = (competencesReuises) => {
  if (!competencesReuises) return [];
  if (typeof competencesReuises === 'string') {
    return competencesReuises.split(',').map(s => s.trim()).filter(s => s);
  }
  if (Array.isArray(competencesReuises)) return competencesReuises;
  return [];
};

/**
 * Map backend Offreemploi to frontend job format
 */
export const mapJobToFrontend = (offreEmploi) => {
  return {
    id: offreEmploi.id,
    title: offreEmploi.titre,
    description: offreEmploi.description,
    location: offreEmploi.ville || 'Remote',
    type: offreEmploi.typeContrat,
    salary: formatSalary(offreEmploi.salaireMin, offreEmploi.salaireMax),
    salaryMin: offreEmploi.salaireMin,
    salaryMax: offreEmploi.salaireMax,
    company: offreEmploi.entreprise?.nomEntreprise || offreEmploi.entreprise?.nom || 'Company',
    companyId: offreEmploi.entreprise?.id,
    skills: parseSkills(offreEmploi.competencesReuises),
    requiredEducation: offreEmploi.niveauEtudesRequises,
    minExperience: offreEmploi.anneesExperienceMin,
    views: offreEmploi.vues || 0,
    matchScore: offreEmploi.tauxMatch || 75,
    latitude: offreEmploi.latitude,
    longitude: offreEmploi.longitude,
    country: offreEmploi.country,
    createdAt: offreEmploi.created_at,
    createdAtFormatted: formatDate(offreEmploi.created_at),
    // For dashboard compatibility
    nombreCandidatures: offreEmploi.nombreCandidatures || 0,
    matchRate: offreEmploi.tauxMatch || 75,
  };
};

/**
 * Map multiple job offers to frontend format
 */
export const mapJobsToFrontend = (offresEmploi) => {
  if (!Array.isArray(offresEmploi)) return [];
  return offresEmploi.map(mapJobToFrontend);
};

/**
 * Map frontend form data to backend DTO
 */
export const mapFormDataToBackend = (formData, entrepriseId) => {
  return {
    titre: formData.titre,
    description: formData.description,
    lieu: formData.lieu || formData.ville,
    typeContrat: formData.typeContrat,
    salaire: formData.salaire || '',
    entrepriseId: entrepriseId,
    competencesReuises: formData.competencesReuises || '',
    niveauEtudesRequises: formData.niveauEtudesRequises || '',
    anneesExperienceMin: parseInt(formData.anneesExperienceMin) || 0,
  };
};