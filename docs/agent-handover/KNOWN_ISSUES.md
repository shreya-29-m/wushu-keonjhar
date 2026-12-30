# Known Issues & Operational Notes

1. Contact & Dojo Request submissions post to `POST /api/contact` and `POST /api/dojo-requests` when `VITE_API_URL` is configured, and explicitly report static demo mode when `VITE_API_URL` is unset.
2. Live backend execution (`npm --prefix server run dev` / `npm --prefix server run seed`) requires valid `MONGODB_URI` and a 32+ character `JWT_SECRET` (validated on startup by `server/src/config/env.js`); optional Cloudinary (`CLOUDINARY_*`), email recovery (`RESEND_API_KEY`, `RESEND_FROM`), and platform recovery (`PLATFORM_RECOVERY_KEY`) enable their respective admin features when set.
3. Integration tests (`npm --prefix server run test:integration`) use `mongodb-memory-server` (pinned to MongoDB `7.0.14`); the first local or uncached CI run downloads the MongoDB binary before executing.
4. Production launch checklist items (final KDWA photography, YouTube links, sponsor/person approvals, live Render + Vercel deployment verification, GitHub branch protection) remain tracked in `docs/LAUNCH_READINESS.md` and `docs/IMAGE_PLACEHOLDERS.md`.
