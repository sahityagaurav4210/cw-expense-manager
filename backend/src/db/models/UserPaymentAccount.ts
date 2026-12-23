import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../../config/database.config';
import { User } from './User';

export type UserPaymentAccountType = 'bank_account' | 'credit_prepaid_card' | 'debit_card';

export interface UserPaymentAccountAttributes {
  id?: number;
  user_id: number;
  bank_name: string;
  account_number: string;
  type: UserPaymentAccountType;
  statement_generation_date?: number | null;
  is_deleted?: boolean;
  created_at?: Date;
  updated_at?: Date;
}

export class UserPaymentAccount
  extends Model<UserPaymentAccountAttributes>
  implements UserPaymentAccountAttributes
{
  declare public id: number;
  declare public user_id: number;
  declare public bank_name: string;
  declare public account_number: string;
  declare public type: UserPaymentAccountType;
  declare public statement_generation_date: number | null;
  declare public is_deleted: boolean;
  declare public readonly created_at: Date;
  declare public readonly updated_at: Date;
}

UserPaymentAccount.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    user_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: User,
        key: 'id',
      },
    },
    bank_name: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    account_number: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    type: {
      type: DataTypes.ENUM('bank_account', 'credit_prepaid_card', 'debit_card'),
      allowNull: false,
    },
    statement_generation_date: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    is_deleted: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
  },
  {
    sequelize,
    tableName: 'user_payment_accounts',
    schema: 'public',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
  },
);
