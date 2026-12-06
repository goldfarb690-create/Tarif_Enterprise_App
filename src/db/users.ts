import { count, eq, sql } from 'drizzle-orm';
import { db } from './index.ts';
import { users } from './schema.ts';

export async function getOrCreateUser(
  uid: string,
  email: string,
  name?: string,
  emailVerified = false
) {
  try {
    const normalizedEmail = email.trim().toLowerCase();

    const existing = await db
      .select()
      .from(users)
      .where(eq(users.uid, uid))
      .limit(1);

    if (existing.length > 0) {
      const updated = await db
        .update(users)
        .set({
          email: normalizedEmail || existing[0].email,
          name: name || existing[0].name,
        })
        .where(eq(users.uid, uid))
        .returning();
      return updated[0];
    }

    if (normalizedEmail && emailVerified) {
      const invitedMatch = await db
        .select()
        .from(users)
        .where(sql`lower(${users.email}) = ${normalizedEmail}`)
        .limit(1);

      if (
        invitedMatch.length > 0 &&
        invitedMatch[0].uid.startsWith('invited:')
      ) {
        const claimed = await db
          .update(users)
          .set({
            uid,
            email: normalizedEmail,
            name: invitedMatch[0].name || name || normalizedEmail.split('@')[0],
          })
          .where(eq(users.id, invitedMatch[0].id))
          .returning();
        return claimed[0];
      }
    }

    const totalUsersResult = await db.select({ value: count() }).from(users);
    const isFirstUser = Number(totalUsersResult[0]?.value ?? 0) === 0;
    const initialRole = isFirstUser ? 'ADMIN' : 'STAFF';

    const inserted = await db
      .insert(users)
      .values({
        uid,
        email: normalizedEmail || email,
        name: name || normalizedEmail.split('@')[0] || 'User',
        role: initialRole,
      })
      .onConflictDoUpdate({
        target: users.uid,
        set: { email: normalizedEmail || email },
      })
      .returning();

    return inserted[0];
  } catch (error) {
    console.error('Failed to get or create user:', error);
    throw new Error('Failed to synchronize user account.', { cause: error });
  }
}
