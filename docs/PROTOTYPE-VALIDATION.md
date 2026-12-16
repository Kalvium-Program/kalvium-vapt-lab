# Prototype acceptance and mentor guide

## Automated baseline

Run `npm run check` and `npm test`. API tests create a temporary database and distinct student/mentor accounts; test data is deleted afterward. Covered: login/roles, course counts, CSRF/invite handling, student state separation, action prerequisites, incorrect answers, fixed control checks, reset/progress separation, weighted scores, scenario disable and basic safe-rendering source checks.

Passing API tests do not prove production isolation, full browser accessibility, concurrency capacity or complete teaching effectiveness.

## Student account walkthrough

1. Run setup/start; read credentials locally. Register a new student with the generated invite.
2. Verify five modules contain 10/11/12/11/10 LUs. Planned entries must not appear completed.
3. Recon: inspect DNS and headers; submit the two allowed web assets. Retry an incorrect answer first.
4. Network: discover private hosts; scan the portal model; submit the unexpected non-443 management port.
5. Linux: `help`, `ls -l`, `cat config.env`, `chmod 600 config.env`; submit `600`. An unsupported command must not execute.
6. SQL learning: inspect prepared evidence; run retest in legacy mode and observe failure. Select bound query values, apply, retest and submit.
7. XSS learning: inspect prepared evidence; compare modeled HTML interpretation versus plain-text handling. Select plain text, apply, retest and submit. No untrusted markup may execute.
8. Remediation: inspect, apply bound/text/600, retest and submit. Check all control and normal-use assertions.
9. Final: perform DNS/headers/discovery/scan/terminal/HTTP inspection, set the three controls, close management exposure, retest and submit.
10. Reset a passed exercise, reload the browser, and verify best score/attempt history remain. Sign out/in to verify resume.
11. Use another student browser profile: prior student's state and progress must not appear.

## Mentor account walkthrough

1. Sign in with the setup mentor account in a separate browser profile.
2. Verify student progress and prototype-only scoring are clearly visible.
3. Open solutions and reset notes. A student requesting `/api/mentor` must get 403.
4. Disable a scenario, verify student actions cannot access it, then re-enable.
5. View hint/reset/admin audit records. Ensure student account does not have administrative controls.

## Expected outputs / validation

Each scenario supplies its scenario/context, objective, guided example, independent task, hint, learning summary and backend checks through `server/labs.mjs`. Mentor solutions and reset criteria are only returned by authorized mentor routes. Reset returns controls and action prerequisites to baseline without erasing grades. Expected answers are not accepted as proof unless required actions/current control checks also pass.

These are formative prototype checks: viewing model state is not prevented and does not imply assessment-grade anti-cheating. Final course delivery needs richer independent variants and instructor moderation.

## Manual sign-off still required

Student usability review; mentor pedagogical review; mobile and keyboard/screen-reader checks; realistic student network conditions; concurrent access targets; browser-specific rendering; institutional data retention; production security review. Do not mark these complete from API tests.
