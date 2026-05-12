export enum Role {
  CANDIDATE = 'candidate',
  COMPANY = 'company',
  ADMIN = 'admin',
  SUPER_ADMIN = 'super_admin',
}

export const RoleHierarchy = {
  [Role.SUPER_ADMIN]: 100,
  [Role.ADMIN]: 50,
  [Role.COMPANY]: 20,
  [Role.CANDIDATE]: 10,
};

export const AdminRoles = [Role.ADMIN, Role.SUPER_ADMIN];
export const SuperAdminOnly = [Role.SUPER_ADMIN];

