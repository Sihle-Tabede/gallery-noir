# Security upgrade verification — 9 September 2026

## Completed locally

- Backend `npm run check`: ESLint passed; 38 tests passed, 0 failed.
- Frontend `npm run check` with the production API URL: ESLint, all 7 component tests and production build passed.
- Frontend production build uses `VITE_API_URL=https://gallery-noir-backend.onrender.com/api`.
- Production dependency audits: 0 known vulnerabilities in backend and frontend at the time of this check. The frontend fflate dependency was updated to resolve one moderate advisory.
- Existing catalogue/model/media/CORS/production configuration tests retained and passed.
- New security tests: no user/session before signup verification; role injection ignored; keyed OTP hashes; expiry; five wrong attempts; recipient cooldown and hourly limit; old-code invalidation; rollback on email delivery failure; simultaneous code reuse; mandatory login OTP; old JWT rejection; profile field allowlist; unverified email-change rejection; wishlist persistence and ownership; bcrypt byte limit; current password verification; session and pending-code revocation; verified email updates; generic recovery response; logout revocation; repeatable additive migration preserving data.
- New frontend tests: accessible show/hide toggles do not submit forms; password meter updates; signup moves to OTP; failed OTP does not authenticate; successful OTP continues; profile submits only allowed fields; changing accounts immediately hides another customer's wishlist; journal HTML sanitizer removes executable markup.

## Not verified live

- Real Resend delivery, sender DNS, mailbox arrival or spam placement.
- Your Render environment settings, new migration against your hosted database, deployed HTTPS responses, final CORS configuration and end-to-end account flows.
- Visual desktop/mobile browser layout. Browser preview was blocked from accessing the local workspace (ERR_BLOCKED_BY_CLIENT); component tests used jsdom.
- A comprehensive penetration test, independent source audit or stress test.

API tests use PGlite's PostgreSQL engine and a stub email transport. They do not connect to or modify the user's production database. Test-only email substitution exists only inside test files and is not a production configuration option. Large bundle warnings for the 3D gallery and password-strength dictionary are nonfatal.

Deployment and live-check steps are in SECURITY_UPGRADE.md. No service was deployed and no production email was sent during this work.
