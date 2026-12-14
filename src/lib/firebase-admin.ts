import fs from 'node:fs';
import path from 'node:path';
import { cert, getApp, getApps, initializeApp, type ServiceAccount } from 'firebase-admin/app';
import { getAuth, type Auth } from 'firebase-admin/auth';

interface LocalAppletConfig {
  projectId?: string;
}

function readLocalProjectId(): string | undefined {
  const localConfigPath = path.resolve(process.cwd(), 'firebase-applet-config.json');
  if (!fs.existsSync(localConfigPath)) {
    return undefined;
  }
  try {
    const raw = fs.readFileSync(localConfigPath, 'utf8');
    const parsed = JSON.parse(raw) as LocalAppletConfig;
    return typeof parsed.projectId === 'string' && parsed.projectId.trim()
      ? parsed.projectId.trim()
      : undefined;
  } catch {
    return undefined;
  }
}

function parseServiceAccount(): (ServiceAccount & { project_id?: string }) | undefined {
  const raw = process.env['FIREBASE_SERVICE_ACCOUNT_JSON'];
  if (!raw || !raw.trim()) {
    return undefined;
  }
  try {
    return JSON.parse(raw) as ServiceAccount & { project_id?: string };
  } catch {
    console.warn('FIREBASE_SERVICE_ACCOUNT_JSON is set but could not be parsed as valid JSON.');
    return undefined;
  }
}

const serviceAccount = parseServiceAccount();
const projectId =
  process.env['FIREBASE_PROJECT_ID'] ||
  process.env['VITE_FIREBASE_PROJECT_ID'] ||
  process.env['GOOGLE_CLOUD_PROJECT'] ||
  process.env['GCLOUD_PROJECT'] ||
  serviceAccount?.projectId ||
  serviceAccount?.project_id ||
  readLocalProjectId();

export const isAdminAuthConfigured = Boolean(
  projectId || serviceAccount || process.env['GOOGLE_APPLICATION_CREDENTIALS'],
);

const adminApp = isAdminAuthConfigured
  ? getApps().length
    ? getApp()
    : initializeApp({
        ...(serviceAccount ? { credential: cert(serviceAccount) } : {}),
        ...(projectId ? { projectId } : {}),
      })
  : null;

export const adminAuth: Auth | null = adminApp ? getAuth(adminApp) : null;
