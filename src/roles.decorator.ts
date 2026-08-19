import { SetMetadata } from '@nestjs/common';

export enum Role {
    // Restaurant Roles
    OWNER = 'owner',
    MANAGER = 'manager',
    STAFF = 'staff',

    // System Admin Roles (MAVIX Internal)
    S_SUPER_ADMIN = 's_super_admin',
    S_ADMIN = 's_admin',
    S_SUPPORT = 's_support',
    S_SALES = 's_sales',
    S_ACCOUNTANT = 's_accountant',
}

export const ROLES_KEY = 'roles';
export const Roles = (...roles: Role[]) => SetMetadata(ROLES_KEY, roles);
