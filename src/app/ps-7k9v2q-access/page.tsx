import { redirect } from "next/navigation";
import { ADMIN_PATH } from "@/lib/auth";
import AdminDashboard from "@/components/AdminDashboard";
import { isAdmin } from "@/lib/auth";
import { listAppointments, listBlocked } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  if (!(await isAdmin())) redirect(`${ADMIN_PATH}/login`);
  const [appointments, blocked] = await Promise.all([listAppointments(), listBlocked()]);
  return <AdminDashboard initial={appointments} initialBlocked={blocked} />;
}
