import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../../config/database.config';
import { User } from './User';
import { Category } from './Category';
import { UserPaymentAccount } from './UserPaymentAccount';

export interface ExpenseAttributes {
  id?: number;
  user_id: number;
  category_id?: number | null;
  name: string;
  short_description?: string | null;
  amount: number;
  type: 'Fixed' | 'Variable';
  expense_date?: string;
  bill_url?: string | null;
  bill_original_name?: string | null;
  bill_mime_type?: string | null;
  payment_mode?: string | null;
  payment_account_id?: number | null;
  transaction_ref_no?: string | null;
  is_settled?: boolean;
  created_at?: Date;
  updated_at?: Date;
}

export class Expense extends Model<ExpenseAttributes> implements ExpenseAttributes {
  declare public id: number;
  declare public user_id: number;
  declare public category_id: number | null;
  declare public name: string;
  declare public short_description: string | null;
  declare public amount: number;
  declare public type: 'Fixed' | 'Variable';
  declare public expense_date: string;
  declare public bill_url: string | null;
  declare public bill_original_name: string | null;
  declare public bill_mime_type: string | null;
  declare public payment_mode: string | null;
  declare public payment_account_id: number | null;
  declare public transaction_ref_no: string | null;
  declare public is_settled: boolean;
  declare public readonly created_at: Date;
  declare public readonly updated_at: Date;
}

Expense.init(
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
    category_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: Category,
        key: 'id',
      },
    },
    name: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    short_description: {
      type: DataTypes.STRING(250),
      allowNull: true,
    },
    amount: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false,
    },
    type: {
      type: DataTypes.ENUM('Fixed', 'Variable'),
      allowNull: false,
    },
    expense_date: {
      type: DataTypes.DATEONLY,
      allowNull: true,
      defaultValue: DataTypes.NOW,
    },
    bill_url: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    bill_original_name: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    bill_mime_type: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    payment_mode: {
      type: DataTypes.STRING(100),
      allowNull: true,
      defaultValue: 'Cash',
    },
    payment_account_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: UserPaymentAccount,
        key: 'id',
      },
    },
    transaction_ref_no: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    is_settled: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
  },
  {
    sequelize,
    tableName: 'expenses',
    schema: 'public',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
  },
);

User.hasMany(Expense, { foreignKey: 'user_id' });
Expense.belongsTo(User, { foreignKey: 'user_id' });
Category.hasMany(Expense, { foreignKey: 'category_id' });
Expense.belongsTo(Category, { foreignKey: 'category_id' });
UserPaymentAccount.hasMany(Expense, { foreignKey: 'payment_account_id' });
Expense.belongsTo(UserPaymentAccount, { foreignKey: 'payment_account_id' });
