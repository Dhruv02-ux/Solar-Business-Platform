import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { cookies } from "next/headers";
import type { AdminUser, UserRole } from "@/lib/types";

export const SESSION_COOKIE_NAME = "solar_admin_session";
const DATA_DIR = path.join(process.cwd(), "data");
const AUTH_PATH = path.join(DATA_DIR, "local-auth.json");
const SESSION_TTL_SECONDS = 60 * 60 * 12; // 12 hours

interface StoredLocalUser extends AdminUser {
  passwordHash: string; // salt:scryptHex
}

interface LocalAuthFile {
  sessionSecret: string;
  users: StoredLocalUser[];
}

export interface SessionPayload {
  userId: string;
  email: string;
  fullName: string;
  role: UserRole;
  exp: number;
}

export function isLocalSetupAllowed(): boolean {
  // Explicitly disallow local file-based setup in production unless explicitly opted in.
  if (process.env.ALLOW_LOCAL_ADMIN_SETUP === "true") return true;
  if (process.env.NODE_ENV !== "production" && !process.env.NEXT_PUBLIC_SUPABASE_URL) {
    return true;
  }
  return false;
}

async function readAuthFile(): Promise<LocalAuthFile | null> {
  try {
    const raw = await fs.readFile(AUTH_PATH, "utf-8");
    return JSON.parse(raw) as LocalAuthFile;
  } catch {
    return null;
  }
}

async function writeAuthFile(data: LocalAuthFile): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const tmp = `${AUTH_PATH}.${crypto.randomUUID()}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(data, null, 2), "utf-8");
  await fs.rename(tmp, AUTH_PATH);
}

function getSigningSecret(authFile: LocalAuthFile | null): string | null {
  return process.env.SESSION_SECRET || authFile?.sessionSecret || null;
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, expectedHex] = storedHash.split(":");
  if (!salt || !expectedHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(expectedHex, "hex");
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

function signToken(payload: SessionPayload, secret: string): string {
  const data = Buffer.from(JSON.stringify(payload), "utf-8").toString("base64url");
  const sig = crypto.createHmac("sha256", secret).update(data).digest("base64url");
  return `${data}.${sig}`;
}

function verifyToken(token: string, secret: string): SessionPayload | null {
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [data, sig] = parts;
  const expectedSig = crypto.createHmac("sha256", secret).update(data).digest("base64url");
  const a = Buffer.from(sig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const payload = JSON.parse(Buffer.from(data, "base64url").toString("utf-8")) as SessionPayload;
    if (!payload.exp || payload.exp < Math.floor(Date.now() / 1000)) return null;
    return payload;
  } catch {
    return null;
  }
}

export async function hasAnyAdminUser(): Promise<boolean> {
  const auth = await readAuthFile();
  return Boolean(auth && auth.users.length > 0);
}

export async function setupInitialOwner(params: {
  email: string;
  fullName: string;
  password: string;
}): Promise<{ ok: true; user: AdminUser } | { ok: false; error: string }> {
  if (!isLocalSetupAllowed()) {
    return { ok: false, error: "Initial local setup is disabled in this environment." };
  }
  const existing = await readAuthFile();
  if (existing && existing.users.length > 0) {
    return { ok: false, error: "An owner account is already configured." };
  }
  const user: StoredLocalUser = {
    id: `usr-${crypto.randomUUID().slice(0, 8)}`,
    email: params.email.trim().toLowerCase(),
    fullName: params.fullName.trim(),
    role: "owner",
    designation: "Founder / Business Owner",
    isActive: true,
    passwordHash: hashPassword(params.password),
  };
  const authFile: LocalAuthFile = {
    sessionSecret: process.env.SESSION_SECRET || crypto.randomBytes(32).toString("hex"),
    users: [user],
  };
  await writeAuthFile(authFile);
  const { passwordHash: _omit, ...safeUser } = user;
  void _omit;
  return { ok: true, user: safeUser };
}

export async function authenticateLocalUser(
  email: string,
  password: string
): Promise<{ ok: true; token: string; user: AdminUser } | { ok: false; error: string }> {
  const auth = await readAuthFile();
  if (!auth) return { ok: false, error: "Invalid email or password." };
  const normalized = email.trim().toLowerCase();
  const found = auth.users.find((u) => u.email === normalized && u.isActive);
  if (!found || !verifyPassword(password, found.passwordHash)) {
    return { ok: false, error: "Invalid email or password." };
  }
  const secret = getSigningSecret(auth);
  if (!secret) return { ok: false, error: "Session configuration missing." };
  const payload: SessionPayload = {
    userId: found.id,
    email: found.email,
    fullName: found.fullName,
    role: found.role,
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
  };
  const token = signToken(payload, secret);
  const { passwordHash: _omit, ...safeUser } = found;
  void _omit;
  return { ok: true, token, user: safeUser };
}

export async function setSessionCookie(token: string): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}

export async function getSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;
  const auth = await readAuthFile();
  const secret = getSigningSecret(auth);
  if (!secret) return null;
  return verifyToken(token, secret);
}

export async function listLocalStaff(): Promise<AdminUser[]> {
  const auth = await readAuthFile();
  if (!auth) return [];
  return auth.users.map(({ passwordHash: _omit, ...rest }) => {
    void _omit;
    return rest;
  });
}

export async function createLocalStaff(params: {
  email: string;
  fullName: string;
  designation: string;
  role: UserRole;
  password: string;
}): Promise<{ ok: true; user: AdminUser } | { ok: false; error: string }> {
  const auth = await readAuthFile();
  if (!auth) return { ok: false, error: "Auth store not initialized." };
  const email = params.email.trim().toLowerCase();
  if (auth.users.some((u) => u.email === email)) {
    return { ok: false, error: "An account with this email already exists." };
  }
  const user: StoredLocalUser = {
    id: `usr-${crypto.randomUUID().slice(0, 8)}`,
    email,
    fullName: params.fullName.trim(),
    designation: params.designation.trim(),
    role: params.role,
    isActive: true,
    passwordHash: hashPassword(params.password),
  };
  auth.users.push(user);
  await writeAuthFile(auth);
  const { passwordHash: _omit, ...safeUser } = user;
  void _omit;
  return { ok: true, user: safeUser };
}

export function canManageCms(role: UserRole): boolean {
  return role === "owner" || role === "admin";
}

export function canManageOperations(role: UserRole): boolean {
  return role === "owner" || role === "admin" || role === "manager";
}

export function canManageStaff(role: UserRole): boolean {
  return role === "owner";
}
