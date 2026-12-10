import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../../config/database.config';

export interface UserAttributes {
  id?: number;
  name: string;
  email: string;
  phone_no?: string;
  password?: string;
  employment_type: 'Salaried' | 'Self-Employed';
  annual_income?: number | null;
  city?: string | null;
  state?: string | null;
  country?: string | null;
  monthly_savings_goal?: number | null;
  organization_name?: string | null;
  designation?: string | null;
  industry?: string | null;
  organization_type?: 'Government' | 'Private' | 'Semi-Govt' | null;
  role?: 'USER' | 'ADMIN';
  is_active?: boolean;
  profile_photo_url?: string;
  two_factor_method?: 'EMAIL' | 'AUTHENTICATOR';
  authenticator_secret?: string;
  is_authenticator_enabled?: boolean;
  is_terms_accepted?: boolean;
  isTermsAccepted?: boolean;
  created_at?: Date;
  updated_at?: Date;
}

export class User extends Model<UserAttributes> implements UserAttributes {
  declare public id: number;
  declare public name: string;
  declare public email: string;
  declare public phone_no: string;
  declare public password: string;
  declare public employment_type: 'Salaried' | 'Self-Employed';
  declare public annual_income: number | null;
  declare public city: string | null;
  declare public state: string | null;
  declare public country: string | null;
  declare public monthly_savings_goal: number | null;
  declare public organization_name: string | null;
  declare public designation: string | null;
  declare public industry: string | null;
  declare public organization_type: 'Government' | 'Private' | 'Semi-Govt' | null;
  declare public role: 'USER' | 'ADMIN';
  declare public is_active: boolean;
  declare public profile_photo_url: string;
  declare public two_factor_method: 'EMAIL' | 'AUTHENTICATOR';
  declare public authenticator_secret: string;
  declare public is_authenticator_enabled: boolean;
  declare public is_terms_accepted: boolean;
  declare public isTermsAccepted: boolean;
  declare public readonly created_at: Date;
  declare public readonly updated_at: Date;
}

User.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING(32),
      allowNull: false,
    },
    email: {
      type: DataTypes.STRING(32),
      allowNull: false,
      unique: true,
    },
    phone_no: {
      type: DataTypes.STRING(10),
      allowNull: true,
    },
    password: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    employment_type: {
      type: DataTypes.ENUM('Salaried', 'Self-Employed'),
      allowNull: false,
    },
    annual_income: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: true,
      defaultValue: null,
    },
    city: {
      type: DataTypes.STRING(80),
      allowNull: true,
      defaultValue: null,
    },
    state: {
      type: DataTypes.STRING(80),
      allowNull: true,
      defaultValue: null,
    },
    country: {
      type: DataTypes.STRING(80),
      allowNull: true,
      defaultValue: null,
    },
    monthly_savings_goal: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: true,
      defaultValue: null,
    },
    organization_name: {
      type: DataTypes.STRING(120),
      allowNull: true,
      defaultValue: null,
    },
    designation: {
      type: DataTypes.STRING(100),
      allowNull: true,
      defaultValue: null,
    },
    industry: {
      type: DataTypes.STRING(80),
      allowNull: true,
      defaultValue: null,
    },
    organization_type: {
      type: DataTypes.STRING(30),
      allowNull: true,
      defaultValue: null,
    },
    role: {
      type: DataTypes.STRING(20),
      allowNull: false,
      defaultValue: 'USER',
    },
    is_active: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
    },
    profile_photo_url: {
      type: DataTypes.STRING(500),
      allowNull: true,
    },
    two_factor_method: {
      type: DataTypes.STRING(20),
      allowNull: false,
      defaultValue: 'EMAIL',
    },
    authenticator_secret: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    is_authenticator_enabled: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
    is_terms_accepted: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
    isTermsAccepted: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
  },
  {
    sequelize,
    tableName: 'users',
    schema: 'public',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
  },
);
