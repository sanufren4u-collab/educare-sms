import { RoleType } from "@prisma/client";

export const ROLE_PERMISSIONS: Record<RoleType, string[]> = {
  SUPER_ADMIN: ["platform:*", "tenant:create", "tenant:impersonate"],
  SCHOOL_ADMIN: ["academics:*", "admissions:*", "cms:*", "timetable:*", "users:*"],
  PRINCIPAL: ["kpi:read", "approvals:decide", "exams:publish"],
  TEACHER: ["attendance:write", "assignments:*", "marks:write"],
  STUDENT: ["academics:read", "assignments:submit", "results:read"],
  PARENT: ["child:read", "fees:pay", "ptm:book"],
  ACCOUNTANT: ["fees:*", "invoices:*", "payroll:*"],
  IT_ADMIN: ["security:*", "audit:read", "tickets:*"],
  LIBRARIAN: ["library:*"],
  TRANSPORT_MANAGER: ["transport:*"],
  RECEPTIONIST: ["visitors:*", "admissions:create"],
  HOSTEL_WARDEN: ["hostel:*"],
};

export function hasPermission(role: RoleType, permission: string): boolean {
  const perms = ROLE_PERMISSIONS[role] || [];
  const [domain] = permission.split(":");
  return perms.includes("platform:*") || perms.includes(`${domain}:*`) || perms.includes(permission);
}
