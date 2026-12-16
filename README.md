# Kalvium VAPT Lab — public environment

**Live:** https://kalvium-program.github.io/kalvium-vapt-lab/

No login, email, invite or subscription. Open the link and practise.

Seven interactive workspaces: reconnaissance, network model, simulated Linux terminal, SQL-control evidence, XSS-control evidence, remediation and an integrated challenge. Reset, hints, attempts and progress work entirely in the browser. Use the dashboard's Clear local data button to erase this browser's practice history.

## Boundaries

This is a public simulation prototype, not an actual penetration-testing sandbox. No live network scanning, real operating-system terminal, injectable database, untrusted script execution or exploitation framework is exposed. SQL/XSS exercises use prepared traces and control models. Public scores and expected answers are inspectable/editable in client code and must not be used for formal assessment. Browser storage is not shared across devices and can be cleared by browser settings; no student records are sent to a backend.

## Deploy

GitHub Actions builds `site/` with `node scripts/build-pages.mjs` and deploys through GitHub Pages on pushes to main. Pages settings must use GitHub Actions. The site uses relative assets for repository-path hosting. No Render account is required.

## Local static preview

```bash
node scripts/build-pages.mjs
```

Serve `site/` using any static web server. Open through HTTP rather than file:// because browser modules require it.

## Repository layout

- `public/`: UI and local browser data adapter.
- `server/labs.mjs`: reusable teaching models, built into the public site without Node dependencies.
- `scripts/build-pages.mjs`: generates no-login static version.
- `.github/workflows/pages.yml`: public deployment.
- `server/app.mjs`, Dockerfile and Render config: optional legacy backend prototype, NOT used by the public site. No backend accounts or mentor UI are included in the Pages build.

Backend prototype checks: `npm run check` and `npm test`. Public browser smoke check verified no-login startup, reconnaissance completion and saved progress after reload. No HLD or curriculum files are present in the current repository tree.

Never commit `.env`, `.local-credentials`, `var/` or real personal data. Any real executable sandbox expansion needs separate backend security engineering; GitHub Pages cannot host it.
