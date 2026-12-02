import { eq } from "drizzle-orm";

import db from "../../db/data/index.js";
import { users, UserUpdate, type UserInsert } from "../../db/schema/users.js";

export const authRepository = {
  async createUser(input: UserInsert) {
    const [newUser] = await db
      .insert(users)
      .values(input)
      .returning({ id: users.id, email: users.email });

    return newUser;
  },

  async findUserById(id: string) {
    const [user] = await db
      .select({
        id: users.id,
        email: users.email,
        isVerified: users.isVerified,
      })
      .from(users)
      .where(eq(users.id, id));

    return user;
  },

  async findUserByEmail(email: string) {
    const [user] = await db.select().from(users).where(eq(users.email, email));

    return user;
  },

  async updateUserInfo(input: UserUpdate) {
    const [user] = await db
      .update(users)
      .set(input)
      .returning({ id: users.id, email: users.email });

    return user;
  },

  async deleteUserAccount(id: string) {
    const [deletedUser] = await db
      .delete(users)
      .where(eq(users.id, id))
      .returning();

    return deletedUser;
  },
};
