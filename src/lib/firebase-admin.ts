import { initializeApp, getApps, cert } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

function getFallbackProjectId(): string | undefined {
  const candidatePaths: string[] = [
    path.resolve(process.cwd(), 'firebase-applet-config.json'),
  ];

  try {
    if (typeof import.meta !== 'undefined' && import.meta.url) {
      const currentDir = path.dirname(fileURLToPath(import.meta.url));
      candidatePaths.push(
        path.resolve(currentDir, '../../firebase-applet-config.json')
      );
    }
  } catch {
    // Ignore when import.meta.url is unavailable in bundled CJS runtimes
  }

  for (const configPath of candidatePaths) {
    try {
      if (fs.existsSync(configPath)) {
        const parsed = JSON.parse(fs.readFileSync(configPath, 'utf-8'));
        if (parsed?.projectId) return String(parsed.projectId);
      }
    } catch {
      // Ignore unreadable fallback config and rely on environment variables
    }
  }
  return undefined;
}

if (!getApps().length) {
  const projectId =
    process.env.FIREBASE_PROJECT_ID ||
    process.env.VITE_FIREBASE_PROJECT_ID ||
    getFallbackProjectId();
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n');

  if (projectId && clientEmail && privateKey) {
    initializeApp({
      credential: cert({
        projectId,
        clientEmail,
        privateKey,
      }),
      projectId,
    });
  } else if (projectId) {
    initializeApp({
      projectId,
    });
  } else {
    throw new Error(
      'Firebase project ID is missing. Set FIREBASE_PROJECT_ID in environment variables.'
    );
  }
}

export const adminAuth = getAuth();
