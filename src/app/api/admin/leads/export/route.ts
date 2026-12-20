import { NextResponse } from "next/server";
import { canManageOperations, getSession } from "@/lib/auth/session";
import { readStore } from "@/lib/data/store";
import { csvSafeCell } from "@/lib/security/validate";

export async function GET() {
  const session = await getSession();
  if (!session || !canManageOperations(session.role)) {
    return NextResponse.json({ ok: false, error: "Forbidden" }, { status: 403 });
  }

  const db = await readStore();
  const header = [
    "ID",
    "Date",
    "Name",
    "Phone",
    "Email",
    "Location",
    "Customer Type",
    "Service Required",
    "Monthly Bill (INR)",
    "Status",
    "Follow-up Date",
    "Source",
  ].join(",");

  const rows = db.leads.map((l) =>
    [
      l.id,
      l.createdAt,
      l.name,
      l.phone,
      l.email ?? "",
      l.location,
      l.customerType,
      l.serviceRequired,
      l.monthlyBill ?? "",
      l.status,
      l.followUpDate ?? "",
      l.source,
    ]
      .map(csvSafeCell)
      .join(",")
  );

  const csv = [header, ...rows].join("\n");
  return new NextResponse(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="solar-leads-${new Date().toISOString().slice(0, 10)}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
