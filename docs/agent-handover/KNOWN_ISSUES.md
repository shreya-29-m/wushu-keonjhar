# Known Issues

1. Contact inquiry submission posts to `POST /api/contact` when `VITE_API_URL` is configured, and falls back explicitly to static demo mode (`{ sent: false, demo: true }`) when unconfigured or offline.
2. `VIDEO_HIGHLIGHTS` entries currently have empty `videoUrl` values until verified KDWA YouTube URLs are supplied.
3. Live MongoDB execution (`npm --prefix server run dev` / `npm --prefix server run seed`) requires `MONGODB_URI`, `CLIENT_URL`, and `JWT_SECRET` in `server/.env`; automated CI runs isolated tests without a live database.
4. Placeholder images, member names/bios, contact details, and remaining non-Olympic sponsor logos remain tracked in `docs/IMAGE_PLACEHOLDERS.md` and `docs/LAUNCH_READINESS.md` awaiting verified KDWA content and formal permissions (plus Cloudinary upload integration once production credentials are set).
