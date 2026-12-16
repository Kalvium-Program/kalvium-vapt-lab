# Repository and live hosting

## One project

Private repository: https://github.com/Kalvium-Program/kalvium-vapt-lab

All source, HLD (`docs/Kalvium VAPT Lab - HLD.xlsx`), tests, setup, architecture and deployment config are kept here. Repository was created under the available authenticated GitHub account `Kalvium-Program`. Moving it to `nithyakrishnaa` requires authorization from the appropriate accounts.

Do not commit `.env`, `.local-credentials`, `var/`, student data or database backups. Source CI performs syntax and API checks; it does not claim sandbox security or production readiness.

## Hosted prototype deployment

`Dockerfile` and `render.yaml` package the safe simulation prototype. They do not launch vulnerable applications or real terminal sandboxes.

No hosting credentials are available locally, so no public deployment has been created. A hosting operator must:

1. Sign in to Render and connect this private GitHub repository using an authorized GitHub integration.
2. Create a Blueprint from `render.yaml`; review paid Starter service and persistent disk charges before confirming. No charge has been accepted by this project tooling.
3. Set `MENTOR_EMAIL`. Render generates `MENTOR_PASSWORD` and `STUDENT_INVITE_CODE`; obtain these from the hosting dashboard and store securely. Never put them in GitHub issues, logs or README.
4. Deploy; confirm `/api/health` returns status `ok`. Review persistent disk permissions if startup fails; the Docker process uses the unprivileged node account.
5. Use the generated HTTPS URL. Secure cookies are enabled. Register one invited student and verify mentor access, reset, logout and progress persistence after restart before sharing with a pilot group.
6. Complete operational/security checks from ARCHITECTURE.md before institutional rollout. This is still a simulation prototype, not a finished course or production hardened service.

GitHub Pages is not suitable for the backend, sessions or persistent student progress. Free ephemeral hosting is not substituted for durable storage. Hosting has provider costs even though students pay no subscriptions.

## Local run

`npm run setup`, then `npm start`, then open http://127.0.0.1:3000. Credentials are in the ignored `.local-credentials` file. Docker is not installed on the development machine; container build and hosted deployment remain unverified.
