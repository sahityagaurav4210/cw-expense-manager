import { Role } from '../db/models/Role';
import { logger } from '../config/logger.config';

const DEFAULT_ROLES = [
  {
    name: 'USER',
    description: 'Standard Expense Manager user with access to personal finance features.',
    is_active: true,
  },
  {
    name: 'ADMIN',
    description: 'System Administrator with access to the Admin Panel and User Management.',
    is_active: true,
  },
];

export const seedRoles = async (): Promise<void> => {
  try {
    for (const roleData of DEFAULT_ROLES) {
      const [, created] = await Role.findOrCreate({
        where: { name: roleData.name },
        defaults: roleData,
      });

      if (created) {
        logger.info(`[RoleSeeder] Seeded role: ${roleData.name}`);
      }
    }
  } catch (err) {
    logger.error(`[RoleSeeder] Failed to seed roles: ${(err as Error).message}`);
  }
};
