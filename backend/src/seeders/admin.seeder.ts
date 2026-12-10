import bcrypt from 'bcryptjs';
import { User } from '../db/models/User';
import { logger } from '../config/logger.config';

export const seedAdmin = async (): Promise<void> => {
  try {
    const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    const adminPassword = process.env.ADMIN_PASSWORD?.trim();
    const adminName = process.env.ADMIN_NAME?.trim() || 'System Admin';

    if (!adminEmail || !adminPassword) {
      logger.warn('[AdminSeeder] ADMIN_EMAIL or ADMIN_PASSWORD not configured in .env; skipping admin seeding.');
      return;
    }

    const existingByEmail = await User.findOne({ where: { email: adminEmail } });
    if (existingByEmail) {
      if (existingByEmail.role !== 'ADMIN' || !existingByEmail.is_active) {
        existingByEmail.role = 'ADMIN';
        existingByEmail.is_active = true;
        await existingByEmail.save();
        logger.info(`[AdminSeeder] Promoted/activated existing admin user: ${adminEmail}`);
      }
      return;
    }

    const existingAdmin = await User.findOne({ where: { role: 'ADMIN' } });
    if (existingAdmin) {
      return;
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(adminPassword, salt);

    await User.create({
      name: adminName.slice(0, 32),
      email: adminEmail.slice(0, 32),
      password: hashedPassword,
      employment_type: 'Salaried',
      role: 'ADMIN',
      is_active: true,
      is_terms_accepted: true,
      isTermsAccepted: true,
    });

    logger.info(`[AdminSeeder] System Admin account created successfully for: ${adminEmail}`);
  } catch (err) {
    logger.error(`[AdminSeeder] Failed to seed system admin: ${(err as Error).message}`);
  }
};
