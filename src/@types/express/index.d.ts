import { OTPInsert } from "@/db/schema/otp.ts";
import { UserInsert } from "@/db/schema/users.ts";

declare global {
  namespace Express {
    interface Request {
      userId?: string;
      userEmail?: string;
      purpose?: OTPInsert["purpose"];
    }
  }
}

export type SessionPayload = Pick<UserInsert, "id" | "email">;
