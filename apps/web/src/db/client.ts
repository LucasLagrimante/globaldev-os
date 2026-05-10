import { PGlite } from '@electric-sql/pglite';
import { drizzle } from 'drizzle-orm/pglite';
import { schema } from './schema';

let clientPromise: Promise<PGlite> | null = null;

export async function getPgliteClient(): Promise<PGlite> {
  clientPromise ??= createClient();
  return clientPromise;
}

export async function getDatabase() {
  const client = await getPgliteClient();
  return drizzle(client, { schema });
}

async function createClient(): Promise<PGlite> {
  const client = new PGlite('idb://globaldev-os-v1');
  await runMigrations(client);
  return client;
}

async function runMigrations(client: PGlite): Promise<void> {
  await client.exec(`
    CREATE TABLE IF NOT EXISTS profiles (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      target_role TEXT,
      target_market TEXT,
      target_language_level TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS activity_logs (
      id TEXT PRIMARY KEY,
      profile_id TEXT NOT NULL,
      activity_date TEXT NOT NULL,
      activity_type TEXT NOT NULL,
      module TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT,
      xp INTEGER NOT NULL DEFAULT 0,
      duration_minutes INTEGER,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS activity_logs_profile_date_idx
      ON activity_logs (profile_id, activity_date);

    CREATE TABLE IF NOT EXISTS weekly_checkpoints (
      id TEXT PRIMARY KEY,
      profile_id TEXT NOT NULL,
      week_start TEXT NOT NULL,
      week_end TEXT NOT NULL,
      private_classes_score INTEGER NOT NULL DEFAULT 0,
      group_classes_score INTEGER NOT NULL DEFAULT 0,
      platform_score INTEGER NOT NULL DEFAULT 0,
      speaking_score INTEGER NOT NULL DEFAULT 0,
      writing_score INTEGER NOT NULL DEFAULT 0,
      technical_content_score INTEGER NOT NULL DEFAULT 0,
      correction_review_score INTEGER NOT NULL DEFAULT 0,
      linkedin_score INTEGER NOT NULL DEFAULT 0,
      interview_score INTEGER NOT NULL DEFAULT 0,
      total_score INTEGER NOT NULL DEFAULT 0,
      review_notes TEXT,
      next_week_priorities TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS linkedin_snapshots (
      id TEXT PRIMARY KEY,
      profile_id TEXT NOT NULL,
      snapshot_date TEXT NOT NULL,
      profile_language TEXT,
      headline_score INTEGER NOT NULL DEFAULT 0,
      about_score INTEGER NOT NULL DEFAULT 0,
      experience_score INTEGER NOT NULL DEFAULT 0,
      skills_score INTEGER NOT NULL DEFAULT 0,
      portfolio_score INTEGER NOT NULL DEFAULT 0,
      recruiter_readiness_score INTEGER NOT NULL DEFAULT 0,
      profile_views INTEGER,
      search_appearances INTEGER,
      connections_count INTEGER,
      notes TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS linkedin_actions (
      id TEXT PRIMARY KEY,
      profile_id TEXT NOT NULL,
      action_type TEXT NOT NULL,
      description TEXT NOT NULL,
      status TEXT NOT NULL,
      scheduled_for TEXT,
      completed_at TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS evidence_items (
      id TEXT PRIMARY KEY,
      profile_id TEXT NOT NULL,
      evidence_type TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT,
      evidence_date TEXT NOT NULL,
      file_url TEXT,
      external_url TEXT,
      related_module TEXT,
      tags TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
  `);
}
