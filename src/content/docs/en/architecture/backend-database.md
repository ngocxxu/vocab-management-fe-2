# Database

The app stores data in PostgreSQL. Prisma is the database toolkit that the code uses to read and write it.

## Details

- **Schema.** The Prisma schema is `prisma/schema.prisma`. It uses the `postgresql` provider and the `prisma-client-js` client.
- **Table names.** `@@map` sets the table name. The schema has 32 mapped models. For example, the `Subject` model maps to the table `subject`.
- **Column names.** `@map` sets snake_case column names. Examples are `price_label`, `subject_id` and `question_type`.
- **Migrations.** The migration files are in `prisma/migrations`.
- **Seed.** `prisma/seed.ts` loads starter data.

## Key files

| File | Role |
|---|---|
| `vocab-management-be-2/prisma/schema.prisma` | Models, names and relations. |
| `vocab-management-be-2/prisma/migrations` | Migration history. |
| `vocab-management-be-2/prisma/seed.ts` | Seed script. |

## Related

- [Backend](/docs/architecture/backend)
- [Architecture rules](/docs/architecture/backend-architecture-rules)
- [Redis and cache](/docs/architecture/backend-redis-cache)
