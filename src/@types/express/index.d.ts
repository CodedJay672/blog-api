import type { OTPSelect } from "@/db/schema/otp.ts";
import type { UserSelect } from "@/db/schema/users.ts";

declare global {
  namespace Express {
    interface Request {
      user: SessionPayload;
      purpose?: OTPSelect["purpose"];
      profile?: {
        id: string;
        username: string | null;
      };
    }
  }
}

export type SessionPayload = Pick<UserSelect, "id" | "email" | "isVerified">;
