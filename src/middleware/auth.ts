import type { NextFunction, Request, Response } from 'express';
import type { DecodedIdToken } from 'firebase-admin/auth';
import { adminAuth } from '../lib/firebase-admin.ts';
import { getOrCreateUser } from '../db/users.ts';

export interface DbUser {
  id: number;
  uid: string;
  name: string;
  email: string;
  role: string;
}

export interface AuthRequest extends Request {
  user?: DecodedIdToken;
  dbUser?: DbUser;
}

export const requireAuth = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized: Missing token' });
  }

  const token = authHeader.split('Bearer ')[1];
  let decodedToken: DecodedIdToken;
  try {
    decodedToken = await adminAuth.verifyIdToken(token);
    req.user = decodedToken;
  } catch (error) {
    console.error('Error verifying Firebase ID token:', error);
    return res.status(401).json({
      error:
        'লগইন টোকেন যাচাই করা যায়নি। Firebase Project ID (FIREBASE_PROJECT_ID) সঠিক আছে কি না যাচাই করুন।',
    });
  }

  try {
    const dbUser = await getOrCreateUser(
      decodedToken.uid,
      decodedToken.email || '',
      decodedToken.name || undefined,
      decodedToken.email_verified === true
    );
    req.dbUser = dbUser;
    next();
  } catch (error) {
    console.error('Database error during user sync:', error);
    return res.status(500).json({
      error:
        'ডাটাবেস সংযোগ ব্যর্থ হয়েছে। Vercel-এ DATABASE_URL সেট করা আছে কি না এবং Neon-এ neon_schema.sql রান করা হয়েছে কি না যাচাই করুন।',
    });
  }
};

export const requireAdmin = (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  if (!req.dbUser || req.dbUser.role !== 'ADMIN') {
    return res
      .status(403)
      .json({ error: 'Forbidden: Admin access required for this resource.' });
  }
  next();
};
