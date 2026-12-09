import crypto from "crypto";

const STORAGE_PREFIX = "enc:v1:";

const getStorageKey = (): Buffer => {
  const secret =
    process.env.PAYMENT_ENCRYPTION_KEY ||
    process.env.JWT_SECRET ||
    "cw_expense_tracker_payment_key_2026";
  return crypto.createHash("sha256").update(secret).digest();
};

const loadOrGenerateRsaKeys = (): { publicKey: string; privateKey: string } => {
  const envPublic = process.env.PAYMENT_RSA_PUBLIC_KEY?.replace(/\\n/g, "\n");
  const envPrivate = process.env.PAYMENT_RSA_PRIVATE_KEY?.replace(/\\n/g, "\n");

  if (envPublic && envPrivate) {
    return { publicKey: envPublic, privateKey: envPrivate };
  }

  const { publicKey, privateKey } = crypto.generateKeyPairSync("rsa", {
    modulusLength: 2048,
    publicKeyEncoding: { type: "spki", format: "pem" },
    privateKeyEncoding: { type: "pkcs8", format: "pem" },
  });

  return { publicKey, privateKey };
};

const rsaKeys = loadOrGenerateRsaKeys();

export class PaymentCryptoService {
  public static getTransportPublicKey(): string {
    return rsaKeys.publicKey;
  }

  public static decryptFromTransport(encryptedBase64: string): string {
    const buffer = Buffer.from(encryptedBase64, "base64");
    const decrypted = crypto.privateDecrypt(
      {
        key: rsaKeys.privateKey,
        padding: crypto.constants.RSA_PKCS1_OAEP_PADDING,
        oaepHash: "sha256",
      },
      buffer
    );
    return decrypted.toString("utf-8").trim();
  }

  public static encryptForStorage(plainText: string): string {
    const iv = crypto.randomBytes(12);
    const cipher = crypto.createCipheriv("aes-256-gcm", getStorageKey(), iv);
    const encrypted = Buffer.concat([cipher.update(plainText, "utf8"), cipher.final()]);
    const authTag = cipher.getAuthTag();
    return `${STORAGE_PREFIX}${iv.toString("hex")}:${authTag.toString("hex")}:${encrypted.toString("hex")}`;
  }

  public static decryptFromStorage(storedValue: string): string {
    if (!storedValue || !storedValue.startsWith(STORAGE_PREFIX)) {
      return storedValue;
    }
    const payload = storedValue.slice(STORAGE_PREFIX.length);
    const [ivHex, authTagHex, encryptedHex] = payload.split(":");
    if (!ivHex || !authTagHex || !encryptedHex) {
      throw new Error("Invalid encrypted payment account format.");
    }

    const decipher = crypto.createDecipheriv(
      "aes-256-gcm",
      getStorageKey(),
      Buffer.from(ivHex, "hex")
    );
    decipher.setAuthTag(Buffer.from(authTagHex, "hex"));
    const decrypted = Buffer.concat([
      decipher.update(Buffer.from(encryptedHex, "hex")),
      decipher.final(),
    ]);
    return decrypted.toString("utf-8");
  }
}
