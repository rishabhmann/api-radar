import { SetMetadata } from '@nestjs/common';
import { Role } from '../../../../generated/prisma/client';

export const ROLES_METADATA_KEY = 'roles';
export const Roles = (...roles: Role[]) =>
  SetMetadata(ROLES_METADATA_KEY, roles);
