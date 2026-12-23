import { Response } from "express";
import { AuthenticatedRequest } from "../middlewares/auth.middleware";
import { UserPaymentAccountService } from "../services/userPaymentAccount.service";
import { PaymentCryptoService } from "../services/paymentCrypto.service";
import { userPaymentAccountSchema, validatePaymentAccountNumber } from "../validators";

export class UserPaymentAccountController {
  public static async getPublicKey(req: AuthenticatedRequest, res: Response) {
    try {
      if (!req.user?.id) {
        return res.status(401).json({ status: "error", message: "Unauthorized." });
      }
      return res.status(200).json({
        status: "success",
        data: { publicKey: PaymentCryptoService.getTransportPublicKey() },
      });
    } catch (err) {
      return res.status(500).json({ status: "error", message: (err as Error).message });
    }
  }

  public static async getAll(req: AuthenticatedRequest, res: Response) {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return res.status(401).json({ status: "error", message: "Unauthorized." });
      }

      const accounts = await UserPaymentAccountService.getUserPaymentAccounts(userId);
      return res.status(200).json({ status: "success", data: accounts });
    } catch (err) {
      return res.status(500).json({ status: "error", message: (err as Error).message });
    }
  }

  public static async create(req: AuthenticatedRequest, res: Response) {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return res.status(401).json({ status: "error", message: "Unauthorized." });
      }

      const { error, value } = userPaymentAccountSchema.validate(req.body);
      if (error) {
        return res.status(400).json({ status: "error", message: error.details[0].message });
      }

      let decryptedNumber = "";
      try {
        decryptedNumber = PaymentCryptoService.decryptFromTransport(
          value.encrypted_account_number
        ).replace(/\s+/g, "");
      } catch {
        return res.status(400).json({
          status: "error",
          message: "Failed to decrypt account or card number.",
        });
      }

      const validationError = validatePaymentAccountNumber(value.type, decryptedNumber);
      if (validationError) {
        return res.status(400).json({ status: "error", message: validationError });
      }

      const messageMap: Record<string, string> = {
        bank_account: "Bank account added successfully.",
        credit_prepaid_card: "Credit / Prepaid card added successfully.",
        debit_card: "Debit card added successfully.",
      };

      let statementGenDate: number | null = null;
      if (value.type === "credit_prepaid_card") {
        const parsedDay = parseInt(String(req.body.statement_generation_date ?? ""), 10);
        if (Number.isNaN(parsedDay) || parsedDay < 1 || parsedDay > 31) {
          return res.status(400).json({
            status: "error",
            message: "Statement generation date (1-31) is required for credit cards.",
          });
        }
        statementGenDate = parsedDay;
      }

      const created = await UserPaymentAccountService.createUserPaymentAccount(userId, {
        bank_name: value.bank_name,
        account_number: decryptedNumber,
        type: value.type,
        statement_generation_date: statementGenDate,
        captchaText: value.captchaText,
        captchaId: value.captchaId,
      });

      return res.status(201).json({
        status: "success",
        message: messageMap[value.type] || "Added successfully.",
        data: created,
      });
    } catch (err) {
      return res.status(400).json({ status: "error", message: (err as Error).message });
    }
  }

  public static async update(req: AuthenticatedRequest, res: Response) {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return res.status(401).json({ status: "error", message: "Unauthorized." });
      }

      const accountId = parseInt(req.params.id, 10);
      if (Number.isNaN(accountId) || accountId <= 0) {
        return res.status(400).json({ status: "error", message: "Invalid account ID." });
      }

      const { bank_name, type, statement_generation_date } = req.body || {};
      if (!bank_name || !String(bank_name).trim()) {
        return res.status(400).json({ status: "error", message: "Bank name is required." });
      }
      if (!["bank_account", "credit_prepaid_card", "debit_card"].includes(type)) {
        return res.status(400).json({ status: "error", message: "Invalid account type." });
      }

      let statementGenDate: number | null = null;
      if (type === "credit_prepaid_card") {
        const parsedDay = parseInt(String(statement_generation_date ?? ""), 10);
        if (Number.isNaN(parsedDay) || parsedDay < 1 || parsedDay > 31) {
          return res.status(400).json({
            status: "error",
            message: "Statement generation date (1-31) is required for credit cards.",
          });
        }
        statementGenDate = parsedDay;
      }

      const updated = await UserPaymentAccountService.updateUserPaymentAccount(userId, accountId, {
        bank_name: String(bank_name).trim(),
        type,
        statement_generation_date: statementGenDate,
      });

      return res.status(200).json({
        status: "success",
        message: "Account / Card updated successfully.",
        data: updated,
      });
    } catch (err) {
      return res.status(400).json({ status: "error", message: (err as Error).message });
    }
  }

  public static async delete(req: AuthenticatedRequest, res: Response) {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return res.status(401).json({ status: "error", message: "Unauthorized." });
      }

      const id = parseInt(req.params.id, 10);
      if (Number.isNaN(id)) {
        return res.status(400).json({ status: "error", message: "Invalid account ID." });
      }

      const result = await UserPaymentAccountService.deleteUserPaymentAccount(userId, id);
      return res.status(200).json({ status: "success", message: result.message });
    } catch (err) {
      return res.status(400).json({ status: "error", message: (err as Error).message });
    }
  }
}
