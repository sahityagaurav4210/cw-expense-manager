import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../../config/database.config';
import { User } from './User';

export interface UserAppSettingAttributes {
  id?: number;
  user_id: number;
  currency_symbol: string;
  date_format: string;
  compact_tables: boolean;
  table_density: string;
  debt_email_alerts: boolean;
  login_email_alerts: boolean;
  created_at?: Date;
  updated_at?: Date;
}

export class UserAppSetting extends Model<UserAppSettingAttributes> implements UserAppSettingAttributes {
  declare public id: number;
  declare public user_id: number;
  declare public currency_symbol: string;
  declare public date_format: string;
  declare public compact_tables: boolean;
  declare public table_density: string;
  declare public debt_email_alerts: boolean;
  declare public login_email_alerts: boolean;
  declare public readonly created_at: Date;
  declare public readonly updated_at: Date;
}

UserAppSetting.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    user_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      unique: true,
      references: {
        model: User,
        key: 'id',
      },
    },
    currency_symbol: {
      type: DataTypes.STRING(10),
      allowNull: false,
      defaultValue: '₹',
    },
    date_format: {
      type: DataTypes.STRING(30),
      allowNull: false,
      defaultValue: 'YYYY-MM-DD',
    },
    compact_tables: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
    table_density: {
      type: DataTypes.STRING(20),
      allowNull: false,
      defaultValue: 'comfortable',
    },
    debt_email_alerts: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
    },
    login_email_alerts: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
    },
  },
  {
    sequelize,
    tableName: 'user_app_settings',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
  },
);
