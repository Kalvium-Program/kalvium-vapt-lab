# Architecture and feasibility

## Prototype choice

Node.js 24 built-in HTTP + built-in SQLite + dependency-free browser JavaScript. Rationale: works on this laptop, no Docker available, no server dependency installation, easy local validation. React/FastAPI/PostgreSQL remain possible production choices; adding frameworks does not itself improve lab isolation. No external network APIs, analytics, fonts, CDNs or learning platforms are required at runtime.

The app process owns a persistent control-plane SQLite database. Students are keyed by immutable server-generated IDs. Scenario state uses `(user_id, lab)`; attempts and progress use independent tables. A lab reset rewrites state only. Sessions are opaque random tokens stored hashed, expire after four hours, and carry per-session CSRF tokens. Student-supplied role/user identifiers are not used for authorization. Mentor routes check database roles.

Browser -> same-origin backend -> local teaching models and backend validators -> persistent progress.

No code path invokes a shell, performs an arbitrary scan or executes submitted JavaScript/SQL. The HTTP inspector shows prepared records; it is not an outbound HTTP proxy. The terminal parses a fixed set of commands. SQL secure-mode retests use bound SQLite parameters against a disposable synthetic database, never the student-account database. XSS traces remain plain text, and UI content uses textContent.

## Proposed centrally hosted production architecture

- Owned web origin and HTTPS gateway -> platform API -> managed PostgreSQL control-plane data.
- Institutional identity integration; controlled enrollment, role management, account recovery and deprovisioning.
- Versioned scenario registry and local teaching datasets, reviewed offline before publication. No mandatory runtime CVE API dependency.
- Separate sandbox broker and worker network if genuine terminal workloads become necessary. Never mount a Docker socket into the platform app; do not give the app broad cluster-admin credentials.
- Per-session strong isolation (evaluate microVM or hardened runtime), deny-by-default egress and explicit target networks, non-root workloads, dropped capabilities, restricted syscalls, read-only base filesystems, disposable writable layers, CPU/memory/process/disk limits and hard TTLs.
- Lab identities must not inherit platform/database credentials. A private gateway authenticates and authorizes every session route; target services never become unrestricted public targets.
- Read-only versioned fixtures plus per-student layers; reset destroys only the disposable layer. Progress remains in control-plane storage.
- Queue/admission limits, sandbox expiry cleanup, operator emergency stop, scenario disable switch, audit trail and restore verification.

This is a defensive deployment specification, not implemented sandbox infrastructure. No real exploit deployment instructions or exploitation framework runner is included.

## Security and operational gaps before public hosting

1. HTTPS termination, secure cookies, trusted proxy configuration and strict Origin validation for the actual hosted domain.
2. Institutional SSO/account recovery, secure invitation issuance, password rotation and operator access control.
3. Durable centralized throttling rather than in-process counters; asynchronous password derivation/worker limits to avoid synchronous CPU stalls under load.
4. Durable database backup/restore, schema migration, retention and access/deletion policy; encrypted storage; audit integrity and alerting.
5. Independently reviewed validators; challenge variants and attempt policies for higher-stakes use.
6. Load testing with expected enrollment, browser accessibility checks and student usability validation.
7. Actual sandbox breakout/cross-session containment review if introducing executable labs. Do not equate current logical data separation with container security.
8. Versioned scenario updates and rollback. Prototype permits enable/disable; changing scenario content currently requires reviewed source changes and redeployment.

## Infrastructure cost

Students pay no subscription and install no heavy tools. Hosting is not necessarily free: compute, storage, HTTPS/domain operations, backups and operator support need a Kalvium budget. GitHub Actions is CI, not the live lab host. GitHub Pages cannot run this backend. No claim of a free production hosting tier is made.
