import { UserPaymentAccount, UserPaymentAccountType } from "../db/models/UserPaymentAccount";
import { sequelize } from "../config/database.config";
import { CaptchaValidationService } from "./captchaValidation.service";
import { PaymentCryptoService } from "./paymentCrypto.service";

export const maskAccountNumber = (num: string): string => {
  const trimmed = String(num || "").trim();
  if (trimmed.length <= 4) return trimmed;
  return `${"•".repeat(Math.max(4, trimmed.length - 4))} ${trimmed.slice(-4)}`;
};

const sanitizeAccount = (record: UserPaymentAccount) => {
  const plainNumber = PaymentCryptoService.decryptFromStorage(record.account_number);
  return {
    id: record.id,
    bank_name: record.bank_name,
    account_number: maskAccountNumber(plainNumber),
    type: record.type,
    statement_generation_date: record.statement_generation_date ?? null,
    created_at: record.created_at,
  };
};

export class UserPaymentAccountService {
  private static columnEnsured = false;

  private static async ensureStatementGenerationDateColumn(): Promise<void> {
    if (this.columnEnsured) return;
    try {
      await sequelize.query(
        "ALTER TABLE public.user_payment_accounts ADD COLUMN IF NOT EXISTS statement_generation_date INTEGER NULL;"
      );
      this.columnEnsured = true;
    } catch {
      // ignore if already exists or handled elsewhere
    }
  }

  public static async getUserPaymentAccounts(userId: number) {
    await this.ensureStatementGenerationDateColumn();
    const accounts = await UserPaymentAccount.findAll({
      where: { user_id: userId, is_deleted: false },
      order: [["id", "DESC"]],
    });

    return accounts.map(sanitizeAccount);
  }

  public static async createUserPaymentAccount(
    userId: number,
    data: {
      bank_name: string;
      account_number: string;
      type: UserPaymentAccountType;
      statement_generation_date?: number | null;
      captchaText: string;
      captchaId?: string | number;
    }
  ) {
    await this.ensureStatementGenerationDateColumn();
    const isCaptchaValid = await CaptchaValidationService.validate(
      data.captchaText,
      data.captchaId || "default"
    );
    if (!isCaptchaValid) {
      throw new Error("Invalid CAPTCHA verification code.");
    }

    const encryptedForDb = PaymentCryptoService.encryptForStorage(data.account_number.trim());

    const created = await UserPaymentAccount.create({
      user_id: userId,
      bank_name: data.bank_name.trim(),
      account_number: encryptedForDb,
      type: data.type,
      statement_generation_date:
        data.type === "credit_prepaid_card" ? data.statement_generation_date ?? null : null,
      is_deleted: false,
    });

    return sanitizeAccount(created);
  }

  public static async updateUserPaymentAccount(
    userId: number,
    accountId: number,
    data: {
      bank_name: string;
      type: UserPaymentAccountType;
      statement_generation_date?: number | null;
    }
  ) {
    await this.ensureStatementGenerationDateColumn();
    const account = await UserPaymentAccount.findOne({
      where: { id: accountId, user_id: userId, is_deleted: false },
    });
    if (!account) {
      throw new Error("Account or card not found.");
    }

    await account.update({
      bank_name: data.bank_name.trim(),
      type: data.type,
      statement_generation_date:
        data.type === "credit_prepaid_card" ? data.statement_generation_date ?? null : null,
    });

    return sanitizeAccount(account);
  }

  public static async deleteUserPaymentAccount(userId: number, id: number) {
    const account = await UserPaymentAccount.findOne({
      where: { id, user_id: userId, is_deleted: false },
    });

    if (!account) {
      throw new Error("Payment account or card not found.");
    }

    account.is_deleted = true;
    await account.save();

    return { message: "Payment account or card removed successfully." };
  }
}
