// src/common/decorators/roles.decorator.ts
import { SetMetadata } from '@nestjs/common';

export const ROLES_KEY = 'roles';

// ✅ Accept string array for roles
export const Roles = (...roles: string[]) => SetMetadata(ROLES_KEY, roles);