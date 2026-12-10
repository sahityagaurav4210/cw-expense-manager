import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from './auth.middleware';
import { User } from '../db/models/User';
import { logger } from '../config/logger.config';

export const requireRole = (...allowedRoles: Array<'USER' | 'ADMIN'>) => {
  return async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      if (!req.user || !req.user.id) {
        return res.status(401).json({ status: 'error', message: 'Authentication required.' });
      }
      const userId = req.user.id;

      const user = await User.findByPk(userId, {
        attributes: ['id', 'role', 'is_active'],
      });

      if (!user) {
        return res.status(401).json({ status: 'error', message: 'User account not found.' });
      }

      if (user.is_active === false) {
        return res.status(403).json({
          status: 'error',
          message: 'Your account has been suspended. Please contact the system administrator.',
        });
      }

      const userRole = ((user.role || 'USER').toUpperCase() as 'USER' | 'ADMIN');
      if (!allowedRoles.includes(userRole)) {
        return res.status(403).json({
          status: 'error',
          message: 'Access denied: You do not have permission to access this resource.',
        });
      }

      req.user = {
        ...req.user,
        id: req.user.id,
        email: req.user.email,
        role: userRole,
      };
      return next();
    } catch (err) {
      logger.error(`[RoleMiddleware] Authorization check failed: ${(err as Error).message}`);
      return res.status(500).json({ status: 'error', message: 'Authorization check failed.' });
    }
  };
};
