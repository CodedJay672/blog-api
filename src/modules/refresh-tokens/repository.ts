import { eq } from "drizzle-orm";
import db from "../../db/data/index.js";

import type { RefreshTokensInsert } from "../../db/schema/refresh-token.js";
import { users } from "../../db/schema/users.js";

const refreshTokenRepository = {
  async createRefreshToken(input: RefreshTokensInsert) {
    db.transaction(async (tx) => {
      // verify that the user has been created
      const [currentUser] = await tx
        .select({ id: users.id, email: users.email })
        .from(users)
        .where(eq(users.id, input.userId));

      if (!currentUser) return null;

      // generate the token hash
    });
  },
};
