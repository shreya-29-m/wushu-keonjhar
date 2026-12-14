# Known Issues

1. Contact inquiry submission currently runs in static demo mode (`submitInquiry()` returns `{ sent: false }`) until `M10-T5` (`POST /api/contact` with server validation and rate limiting) is built.
2. `VIDEO_HIGHLIGHTS` entries currently have empty `videoUrl` values until verified KDWA YouTube URLs are supplied.
3. Backend public content APIs, database models, and admin authentication/CMS (`M10`–`M11`) are still pending; running `server/` in production/dev mode requires a configured `MONGODB_URI` in `server/.env`.
4. Placeholder images, member names/bios, contact details, and sponsor logos remain tracked in `docs/IMAGE_PLACEHOLDERS.md` and `docs/LAUNCH_READINESS.md` awaiting verified KDWA content and formal permissions (Olympic rings/IOC/World Games/IOA removal tracked in second-review Item E).
5. Server `oxlint` + Prettier setup (Item C) and cleanup of unused `ComingSoonPage.jsx` (Item D) are being resolved on `fix/second-repo-review`.
