import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../../config/database.config';

export interface RoleAttributes {
  id?: number;
  name: string;
  description?: string | null;
  is_active: boolean;
  created_at?: Date;
  updated_at?: Date;
}

export class Role extends Model<RoleAttributes> implements RoleAttributes {
  declare public id: number;
  declare public name: string;
  declare public description: string | null;
  declare public is_active: boolean;
  declare public readonly created_at: Date;
  declare public readonly updated_at: Date;
}

Role.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING(30),
      allowNull: false,
      unique: true,
    },
    description: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    is_active: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
    },
  },
  {
    sequelize,
    tableName: 'roles',
    schema: 'master',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
  },
);
