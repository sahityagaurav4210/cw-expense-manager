import { Request, Response } from 'express';
import { AuthenticatedRequest } from '../middlewares/auth.middleware';
import { UserService } from '../services/user.service';
import { AuthService } from '../services/auth.service';
import { updateProfileSchema } from '../validators';
import { User } from '../db/models';
import { redisClient } from '../config/redis.config';

export class UserController {
  public static async getMe(req: Request, res: Response) {
    try {
      const portal = String(req.headers['x-portal'] || 'USER').toUpperCase();
      const isAdminPortal = portal === 'ADMIN';
      const cookieName = isAdminPortal ? 'admin_refresh_token' : 'refresh_token';
      const refreshToken = (req as any).cookies?.[cookieName];
      const authHeader = req.headers.authorization;
      let userId: number | undefined;
      let sessionId: string | undefined;

      if (refreshToken) {
        try {
          const decoded = AuthService.verifyRefreshToken(refreshToken);
          const sessionExists = await redisClient.get(`refresh:${decoded.id}:${refreshToken}`);
          if (sessionExists) {
            userId = decoded.id;
            sessionId = AuthService.getSessionIdFromToken(refreshToken);
          }
        } catch {
          // Fallback to Bearer token if refresh token validation fails
        }
      }

      if (!userId && authHeader && authHeader.startsWith('Bearer ')) {
        try {
          const token = authHeader.substring(7).trim();
          const decoded = AuthService.verifyAccessToken(token);
          if (decoded.sid) {
            const isRevoked = await redisClient.get(`revoked:sid:${decoded.id}:${decoded.sid}`);
            if (!isRevoked) {
              userId = decoded.id;
              sessionId = decoded.sid;
            }
          } else {
            userId = decoded.id;
          }
        } catch {
          // Access token also failed
        }
      }

      if (!userId) {
        return res.status(401).json({ status: 'error', message: 'Session expired or not authenticated.' });
      }

      const user = await User.findByPk(userId, {
        attributes: [
          'id',
          'name',
          'email',
          'phone_no',
          'employment_type',
          'annual_income',
          'profile_photo_url',
          'two_factor_method',
          'is_authenticator_enabled',
          'role',
          'is_active',
        ],
      });

      if (!user || user.is_active === false) {
        return res.status(401).json({ status: 'error', message: 'User not found or account suspended.' });
      }

      const userRole = (user.role || 'USER').toUpperCase();
      if (isAdminPortal && userRole !== 'ADMIN') {
        return res.status(401).json({ status: 'error', message: 'Administrator session required.' });
      }
      if (!isAdminPortal && userRole === 'ADMIN') {
        return res.status(401).json({ status: 'error', message: 'Client user session required.' });
      }

      const accessToken = AuthService.generateAccessToken(user, sessionId);

      return res.status(200).json({
        status: 'success',
        data: {
          user: {
            id: user.id,
            name: user.name,
            email: user.email,
            phone_no: user.phone_no,
            employment_type: user.employment_type,
            annual_income:
              user.annual_income !== null && user.annual_income !== undefined ? Number(user.annual_income) : null,
            profile_photo_url: user.profile_photo_url,
            two_factor_method: user.two_factor_method || 'EMAIL',
            is_authenticator_enabled: Boolean(user.is_authenticator_enabled),
            role: user.role || 'USER',
          },
          accessToken,
        },
      });
    } catch (err) {
      return res.status(401).json({ status: 'error', message: (err as Error).message });
    }
  }

  public static async getProfile(req: AuthenticatedRequest, res: Response) {
    try {
      const userId = req.user?.id;
      if (!userId) return res.status(401).json({ status: 'error', message: 'Unauthorized' });

      const profile = await UserService.getProfile(userId);
      return res.status(200).json({ status: 'success', data: profile });
    } catch (err) {
      return res.status(400).json({ status: 'error', message: (err as Error).message });
    }
  }

  public static async updateProfile(req: AuthenticatedRequest, res: Response) {
    try {
      const userId = req.user?.id;
      if (!userId) return res.status(401).json({ status: 'error', message: 'Unauthorized' });

      const { error, value } = updateProfileSchema.validate(req.body);
      if (error) {
        return res.status(400).json({ status: 'error', message: error.details[0].message });
      }

      const profilePhotoUrl = req.file ? `/uploads/${req.file.filename}` : undefined;
      const updatedProfile = await UserService.updateProfile(userId, value, profilePhotoUrl);
      return res.status(200).json({ status: 'success', message: 'Profile updated successfully', data: updatedProfile });
    } catch (err) {
      return res.status(400).json({ status: 'error', message: (err as Error).message });
    }
  }

  public static async get2FaSettings(req: AuthenticatedRequest, res: Response) {
    try {
      const userId = req.user?.id;
      if (!userId) return res.status(401).json({ status: 'error', message: 'Unauthorized' });

      const settings = await UserService.get2FaSettings(userId);
      return res.status(200).json({ status: 'success', data: settings });
    } catch (err) {
      return res.status(400).json({ status: 'error', message: (err as Error).message });
    }
  }

  public static async setupAuthenticator(req: AuthenticatedRequest, res: Response) {
    try {
      const userId = req.user?.id;
      if (!userId) return res.status(401).json({ status: 'error', message: 'Unauthorized' });

      const setupData = await UserService.setupAuthenticator(userId);
      return res.status(200).json({ status: 'success', data: setupData });
    } catch (err) {
      return res.status(400).json({ status: 'error', message: (err as Error).message });
    }
  }

  public static async verifyAuthenticatorSetup(req: AuthenticatedRequest, res: Response) {
    try {
      const userId = req.user?.id;
      if (!userId) return res.status(401).json({ status: 'error', message: 'Unauthorized' });

      const { code, setAsDefault } = req.body;
      const result = await UserService.verifyAuthenticatorSetup(userId, code, Boolean(setAsDefault));
      return res.status(200).json({ status: 'success', message: result.message, data: result });
    } catch (err) {
      return res.status(400).json({ status: 'error', message: (err as Error).message });
    }
  }

  public static async update2FaMethod(req: AuthenticatedRequest, res: Response) {
    try {
      const userId = req.user?.id;
      if (!userId) return res.status(401).json({ status: 'error', message: 'Unauthorized' });

      const { method } = req.body;
      const result = await UserService.update2FaMethod(userId, method);
      return res.status(200).json({ status: 'success', message: result.message, data: result });
    } catch (err) {
      return res.status(400).json({ status: 'error', message: (err as Error).message });
    }
  }

  public static async disableAuthenticator(req: AuthenticatedRequest, res: Response) {
    try {
      const userId = req.user?.id;
      if (!userId) return res.status(401).json({ status: 'error', message: 'Unauthorized' });

      const result = await UserService.disableAuthenticator(userId);
      return res.status(200).json({ status: 'success', message: result.message, data: result });
    } catch (err) {
      return res.status(400).json({ status: 'error', message: (err as Error).message });
    }
  }
}
