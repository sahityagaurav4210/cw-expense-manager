import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../../config/database.config';
import { User } from './User';

export interface AuditLogAttributes {
  id?: number;
  user_id?: number | null;
  email?: string | null;
  action: string;
  category: string;
  status: 'SUCCESS' | 'FAILED';
  ip_address?: string | null;
  user_agent?: string | null;
  device?: string | null;
  details?: Record<string, any> | null;
  created_at?: Date;
}

export class AuditLog extends Model<AuditLogAttributes> implements AuditLogAttributes {
  declare public id: number;
  declare public user_id: number | null;
  declare public email: string | null;
  declare public action: string;
  declare public category: string;
  declare public status: 'SUCCESS' | 'FAILED';
  declare public ip_address: string | null;
  declare public user_agent: string | null;
  declare public device: string | null;
  declare public details: Record<string, any> | null;
  declare public readonly created_at: Date;
}

AuditLog.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    user_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: User,
        key: 'id',
      },
    },
    email: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    action: {
      type: DataTypes.STRING(80),
      allowNull: false,
    },
    category: {
      type: DataTypes.STRING(40),
      allowNull: false,
      defaultValue: 'AUTH',
    },
    status: {
      type: DataTypes.STRING(20),
      allowNull: false,
      defaultValue: 'SUCCESS',
    },
    ip_address: {
      type: DataTypes.STRING(64),
      allowNull: true,
    },
    user_agent: {
      type: DataTypes.STRING(500),
      allowNull: true,
    },
    device: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    details: {
      type: DataTypes.JSONB,
      allowNull: true,
    },
  },
  {
    sequelize,
    tableName: 'audit_logs',
    schema: 'public',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: false,
  },
);

User.hasMany(AuditLog, { foreignKey: 'user_id' });
AuditLog.belongsTo(User, { foreignKey: 'user_id' });
