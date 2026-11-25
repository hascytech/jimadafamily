# Restrict Admin Access and Resolve the Three Selected Security Findings

## What will change

- Keep the family tree and gallery available to logged-out visitors.
- Disable new account registration and remove sign-up from the app. Permit app sign-in and admin access only for `imranmuhd2000@gmail.com`.
- Leave the other existing account record intact, but deny it access through the app's sign-in and admin areas.
- Resolve only these security findings: `lov_db_rls_tautology_permissive_v1_a0455f38fc0162b2`, `lov_db_rls_tautology_permissive_v1_c07fcecc567f21ec`, and `lov_db_storage_objects_owner_unbound_v1_25b689a584b2006f`.
- Preserve public family and gallery viewing through narrowly scoped read access; keep administrative changes protected. Public gallery photos will remain viewable without signing in.
- Verify public viewing, the approved admin's access, the blocked account's app access, and admin editing. Run a fresh security scan and manage only the three requested findings; do not change or ignore other findings.

## Technical details

- Enforce the email restriction in the sign-in flow and protected admin-area checks; disable account creation in the authentication settings.
- Replace the selected broad database reads with narrowly scoped public read access, while retaining admin-only writes and access to private member details.
- Update the gallery storage access to match its public viewing requirement while retaining admin-only upload, edit, and delete operations.