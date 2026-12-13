# Master Project Context

## Transfer snapshot

- Date: 2026-12-13 (Asia/Calcutta)
- Repository: `https://github.com/shreya-29-m/wushu-keonjhar.git`
- Branch: `feature/landing-page-base`
- HEAD: `15e39a7`
- Product: public Keonjhar District Wushu Association website.

The checked-out implementation is a React 19/Vite 8 single-page landing site in `client/`, with an Express 5/Mongoose 9 scaffold in `server/`. It is not the standalone multi-screen HTML system described in the older handover memory; that description is historical and does not match the current checkout.

## Current capability

The client renders a responsive home page composed from section components, local data modules, Tailwind tokens, dark-mode persistence, a responsive navbar, ticker, share action, filters, FAQ interaction, carousel behavior, and contact form feedback. The server currently exposes only `/api/health` and requires `MONGODB_URI` before it starts.

## Ground-truth verification

`npm run build` and `npm run lint` pass in `client/`. No client test suite exists. No server test suite exists. A live server/database check was not performed because credentials and a running MongoDB instance are not present in the repository.
