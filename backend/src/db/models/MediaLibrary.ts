import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../../config/database.config';
import { User } from './User';

export interface MediaLibraryAttributes {
  id?: number;
  uploaded_by: number;
  title: string;
  description?: string | null;
  media_type: 'DOCUMENT' | 'IMAGE';
  original_name: string;
  stored_name: string;
  mime_type: string;
  file_ext: string;
  file_size: number;
  visibility: 'PRIVATE' | 'PUBLIC';
  is_deleted?: boolean;
  deleted_at?: Date | null;
  deleted_by?: number | null;
  created_at?: Date;
  updated_at?: Date;
}

export class MediaLibrary extends Model<MediaLibraryAttributes> implements MediaLibraryAttributes {
  declare public id: number;
  declare public uploaded_by: number;
  declare public title: string;
  declare public description: string | null;
  declare public media_type: 'DOCUMENT' | 'IMAGE';
  declare public original_name: string;
  declare public stored_name: string;
  declare public mime_type: string;
  declare public file_ext: string;
  declare public file_size: number;
  declare public visibility: 'PRIVATE' | 'PUBLIC';
  declare public is_deleted: boolean;
  declare public deleted_at: Date | null;
  declare public deleted_by: number | null;
  declare public readonly created_at: Date;
  declare public readonly updated_at: Date;
}

MediaLibrary.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    uploaded_by: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: User,
        key: 'id',
      },
    },
    title: {
      type: DataTypes.STRING(120),
      allowNull: false,
    },
    description: {
      type: DataTypes.STRING(250),
      allowNull: true,
    },
    media_type: {
      type: DataTypes.STRING(20),
      allowNull: false,
    },
    original_name: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    stored_name: {
      type: DataTypes.STRING(255),
      allowNull: false,
      unique: true,
    },
    mime_type: {
      type: DataTypes.STRING(120),
      allowNull: false,
    },
    file_ext: {
      type: DataTypes.STRING(15),
      allowNull: false,
    },
    file_size: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    visibility: {
      type: DataTypes.STRING(20),
      allowNull: false,
      defaultValue: 'PRIVATE',
    },
    is_deleted: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
    deleted_at: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    deleted_by: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: User,
        key: 'id',
      },
    },
  },
  {
    sequelize,
    tableName: 'media_library',
    schema: 'public',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
  },
);

User.hasMany(MediaLibrary, { foreignKey: 'uploaded_by', as: 'uploadedMedia' });
MediaLibrary.belongsTo(User, { foreignKey: 'uploaded_by', as: 'uploader' });
