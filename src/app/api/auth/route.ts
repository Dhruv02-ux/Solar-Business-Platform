import { NextResponse } from "next/server";
import { z } from "zod";
import {
  authenticateLocalUser,
  clearSessionCookie,
  getSession,
  hasAnyAdminUser,
  isLocalSetupAllowed,
  setSessionCookie,
  setupInitialOwner,
} from "@/lib/auth/session";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";

const loginSchema = z.object({
  action: z.literal("login"),
  email: z.string().trim().email(),
  password: z.string().min(1),
});

const setupSchema = z.object({
  action: z.literal("setup"),
  fullName: z.string().trim().min(2).max(120),
  email: z.string().trim().email(),
  password: z
    .string()
    .min(10, "Password must be at least 10 characters")
    .regex(/[A-Z]/, "Include at least one uppercase letter")
    .regex(/[a-z]/, "Include at least one lowercase letter")
    .regex(/\d/, "Include at least one number"),
});

const logoutSchema = z.object({
  action: z.literal("logout"),
});

export async function GET() {
  const session = await getSession();
  const hasAdmin = await hasAnyAdminUser();
  return NextResponse.json({
    authenticated: Boolean(session),
    user: session
      ? {
          id: session.userId,
          email: session.email,
          fullName: session.fullName,
          role: session.role,
        }
      : null,
    needsSetup: !hasAdmin && isLocalSetupAllowed(),
    setupAllowed: isLocalSetupAllowed(),
  });
}

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const limit = checkRateLimit(`auth:${ip}`, 15, 10 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      { ok: false, error: `Too many authentication attempts. Try again in ${limit.retryAfterSeconds}s.` },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }

  const parsedLogout = logoutSchema.safeParse(body);
  if (parsedLogout.success) {
    await clearSessionCookie();
    return NextResponse.json({ ok: true });
  }

  const parsedSetup = setupSchema.safeParse(body);
  if (parsedSetup.success) {
    const res = await setupInitialOwner({
      fullName: parsedSetup.data.fullName,
      email: parsedSetup.data.email,
      password: parsedSetup.data.password,
    });
    if (!res.ok) {
      return NextResponse.json({ ok: false, error: res.error }, { status: 400 });
    }
    const authRes = await authenticateLocalUser(
      parsedSetup.data.email,
      parsedSetup.data.password
    );
    if (authRes.ok) {
      await setSessionCookie(authRes.token);
    }
    return NextResponse.json({ ok: true, user: res.user }, { status: 201 });
  }

  const parsedLogin = loginSchema.safeParse(body);
  if (parsedLogin.success) {
    const res = await authenticateLocalUser(
      parsedLogin.data.email,
      parsedLogin.data.password
    );
    if (!res.ok) {
      return NextResponse.json({ ok: false, error: res.error }, { status: 401 });
    }
    await setSessionCookie(res.token);
    return NextResponse.json({ ok: true, user: res.user });
  }

  return NextResponse.json(
    { ok: false, error: "Please check email and password requirements (min 10 chars, upper, lower, number for setup)." },
    { status: 400 }
  );
}
