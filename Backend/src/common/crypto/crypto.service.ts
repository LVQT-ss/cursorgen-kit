import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import * as crypto from "crypto";

@Injectable()
export class CryptoService {
  private readonly algorithm = "aes-256-cbc";
  private readonly key: Buffer;
  private readonly ivLength = 16;

  constructor(private configService: ConfigService) {
    const encryptionKey = this.configService.get<string>("encryption.key");
    if (!encryptionKey || encryptionKey.length !== 32) {
      throw new Error("ENCRYPTION_KEY must be exactly 32 characters");
    }
    this.key = Buffer.from(encryptionKey, "utf8");
  }

  encrypt(text: string): string {
    const iv = crypto.randomBytes(this.ivLength);
    const cipher = crypto.createCipheriv(this.algorithm, this.key, iv);
    let encrypted = cipher.update(text, "utf8", "hex");
    encrypted += cipher.final("hex");
    return iv.toString("hex") + ":" + encrypted;
  }

  decrypt(encryptedText: string): string {
    const parts = encryptedText.split(":");
    if (parts.length !== 2) {
      // If not in encrypted format, return as-is (for legacy/plaintext data)
      console.warn("[CryptoService] Text is not encrypted, returning as-is");
      return encryptedText;
    }

    // Validate IV format (should be 32 hex chars = 16 bytes)
    if (!/^[0-9a-fA-F]{32}$/.test(parts[0])) {
      console.warn("[CryptoService] Invalid IV format, returning as-is");
      return encryptedText;
    }

    try {
      const iv = Buffer.from(parts[0], "hex");
      const encrypted = parts[1];

      const decipher = crypto.createDecipheriv(this.algorithm, this.key, iv);
      let decrypted = decipher.update(encrypted, "hex", "utf8");
      decrypted += decipher.final("utf8");
      return decrypted;
    } catch (error) {
      // If decryption fails, return original text (might be plaintext)
      console.warn(
        "[CryptoService] Decryption failed, returning as-is:",
        error.message,
      );
      return encryptedText;
    }
  }

  // Hash password using bcrypt
  async hashPassword(password: string): Promise<string> {
    const bcrypt = await import("bcrypt");
    const saltRounds = 12;
    return bcrypt.hash(password, saltRounds);
  }

  // Verify password
  async verifyPassword(password: string, hash: string): Promise<boolean> {
    const bcrypt = await import("bcrypt");
    return bcrypt.compare(password, hash);
  }

  // Generate random string
  generateRandomString(length: number = 32): string {
    return crypto.randomBytes(length).toString("hex");
  }

  // Generate HMAC for signatures
  generateHmac(data: string, secret: string): string {
    return crypto.createHmac("sha256", secret).update(data).digest("hex");
  }

  // Verify HMAC signature
  verifyHmac(data: string, secret: string, signature: string): boolean {
    const expectedSignature = this.generateHmac(data, secret);
    return crypto.timingSafeEqual(
      Buffer.from(expectedSignature, "hex"),
      Buffer.from(signature, "hex"),
    );
  }
}
