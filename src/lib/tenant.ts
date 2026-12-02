import { PrismaClient } from "@prisma/client";

export const prisma = new PrismaClient();

/**
 * Resolves a tenant School record from Host header (custom domain or subdomain).
 */
export async function resolveTenantByHost(host: string) {
  const cleanHost = host.split(":")[0].toLowerCase();
  const rootDomain = process.env.PLATFORM_ROOT_DOMAIN || "edupulse.app";

  if (cleanHost.endsWith(`.${rootDomain}`)) {
    const slug = cleanHost.replace(`.${rootDomain}`, "");
    return prisma.school.findUnique({ where: { slug }, include: { theme: true, featureFlags: true } });
  }
  return prisma.school.findUnique({ where: { customDomain: cleanHost }, include: { theme: true, featureFlags: true } });
}

/**
 * Enforces strict tenant isolation on scoped queries.
 */
export function assertTenantScope(recordSchoolId: string | null, sessionSchoolId: string) {
  if (!recordSchoolId || recordSchoolId !== sessionSchoolId) {
    throw new Error("FORBIDDEN_CROSS_TENANT_ACCESS");
  }
}
