# Business requirements

Elora has a public, no-login booking site and a protected ERP for owner, manager, receptionist and technician. The initial scope is one branch while every transactional record remains branch-scoped for expansion.

The booking engine must validate opening hours, employee expertise and availability, resource availability, service buffers, and concurrent requests inside a database transaction. Appointment status and payment status are separate state machines.
