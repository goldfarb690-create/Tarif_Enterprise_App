import { eq } from 'drizzle-orm';
import { sql } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '../db/index.ts';
import { siteSettings } from '../db/schema.ts';
import {
  DEFAULT_SITE_SETTINGS,
  type SiteSettings,
} from '../types/site-settings.ts';

export const siteSettingsSchema = z.object({
  businessName: z.string().trim().min(1, 'Business name is required').max(120),
  taglineBn: z.string().trim().max(400).default(''),
  taglineEn: z.string().trim().max(400).default(''),
  heroEyebrowBn: z.string().trim().max(200).default(''),
  heroEyebrowEn: z.string().trim().max(200).default(''),
  heroTitleBn: z.string().trim().max(300).default(''),
  heroTitleEn: z.string().trim().max(300).default(''),
  heroSubtitleBn: z.string().trim().max(600).default(''),
  heroSubtitleEn: z.string().trim().max(600).default(''),
  aboutTitleBn: z.string().trim().max(300).default(''),
  aboutTitleEn: z.string().trim().max(300).default(''),
  aboutDescriptionBn: z.string().trim().max(1200).default(''),
  aboutDescriptionEn: z.string().trim().max(1200).default(''),
  phone: z.string().trim().max(100).default(''),
  whatsapp: z.string().trim().max(60).default(''),
  email: z.string().trim().max(150).default(''),
  addressBn: z.string().trim().max(300).default(''),
  addressEn: z.string().trim().max(300).default(''),
  hoursBn: z.string().trim().max(200).default(''),
  hoursEn: z.string().trim().max(200).default(''),
  footerNoteBn: z.string().trim().max(200).default(''),
  footerNoteEn: z.string().trim().max(200).default(''),
  invoiceSubtitle: z.string().trim().max(300).default(''),
  invoiceSubnote: z.string().trim().max(200).default(''),
  adminBrandTitle: z.string().trim().max(120).default(''),
  dashboardTitle: z.string().trim().max(200).default(''),
  dashboardSubtitle: z.string().trim().max(400).default(''),
  invoiceSignatureLabel: z.string().trim().max(150).default(''),
  challanNote: z.string().trim().max(400).default(''),
});

function isUndefinedTableError(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false;
  const e = err as { code?: string; cause?: { code?: string } };
  return e.code === '42P01' || e.cause?.code === '42P01';
}

function parseSettingsPayload(rawValue: unknown): Partial<SiteSettings> {
  if (!rawValue) return {};
  if (typeof rawValue === 'string') {
    try {
      const parsed = JSON.parse(rawValue);
      return parsed && typeof parsed === 'object'
        ? (parsed as Partial<SiteSettings>)
        : {};
    } catch {
      return {};
    }
  }
  if (typeof rawValue === 'object') {
    return rawValue as Partial<SiteSettings>;
  }
  return {};
}

async function tryCreateTableIfAllowed() {
  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS site_settings (
      id INTEGER PRIMARY KEY,
      settings_json TEXT NOT NULL,
      updated_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `);
}

export async function readSiteSettings(): Promise<SiteSettings> {
  try {
    const rows = await db
      .select()
      .from(siteSettings)
      .where(eq(siteSettings.id, 1))
      .limit(1);
    const raw = parseSettingsPayload(rows[0]?.settingsJson);
    return {
      ...DEFAULT_SITE_SETTINGS,
      ...raw,
    };
  } catch (err) {
    if (isUndefinedTableError(err)) {
      return DEFAULT_SITE_SETTINGS;
    }
    throw err;
  }
}

export async function saveSiteSettings(
  input: SiteSettings
): Promise<SiteSettings> {
  const merged: SiteSettings = {
    ...DEFAULT_SITE_SETTINGS,
    ...input,
  };
  const serialized = JSON.stringify(merged);

  const performUpsert = async () => {
    await db
      .insert(siteSettings)
      .values({
        id: 1,
        settingsJson: serialized,
        updatedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: siteSettings.id,
        set: {
          settingsJson: serialized,
          updatedAt: new Date(),
        },
      });
  };

  try {
    await performUpsert();
  } catch (err) {
    if (isUndefinedTableError(err)) {
      await tryCreateTableIfAllowed();
      await performUpsert();
    } else {
      throw err;
    }
  }

  return merged;
}
