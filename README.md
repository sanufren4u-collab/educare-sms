# EduPulse Multi-Tenant School Management System (Starter)

## Quick Start
1. `cp .env.example .env` and set your PostgreSQL `DATABASE_URL`.
2. `npm install`
3. `npm run db:push && npm run db:seed`
4. `npm run dev`

## Included Architecture
- `prisma/schema.prisma`: Normalized multi-tenant PostgreSQL schema (`schoolId` isolation).
- `src/lib/tenant.ts`: Host/subdomain tenant resolution & cross-tenant assertion helper.
- `src/lib/rbac.ts`: Role-Based Access Control matrix covering all 12 roles.
- `prisma/seed.ts`: Demo seed script for Oakridge Academy and Greenwood International.
