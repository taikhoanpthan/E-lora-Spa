# Database schema

The executable Phase 1 schema is `supabase/migrations/202612100001_foundation.sql`. It provides organization, branch, profile/role, service, employee/shift/leave, customer, resource, appointment, item, allocation and status-history tables.

All primary keys are UUIDs. Amounts are integer VND. `appointments`, `appointment_items`, and `resource_allocations` preserve snapshots and time intervals for auditability. Remaining sales, inventory, package, CMS and reporting entities are scheduled in later migrations, not mocked in application data.
