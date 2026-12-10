# Business rules

- Do not allow appointments in the past, outside branch hours, or overlapping an employee/resource allocation.
- Validate service qualifications and leave/shift availability before committing an appointment.
- Service price, duration and future commission rule are snapshotted at transaction time.
- Paid invoices are immutable; adjustment, refund and void actions require their own auditable records.
- Every inventory mutation requires a stock movement. Service consumption is idempotent per completion event.
- Phone numbers are normalized before customer upsert. Customer lookup always verifies booking code and phone.
