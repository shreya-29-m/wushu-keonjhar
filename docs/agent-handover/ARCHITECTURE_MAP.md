# Architecture Map

```text
client/src/main.jsx
  -> App.jsx
     -> Navbar / section components / Footer
     -> data/*.js and hooks/useCarousel.js
     -> index.css + tailwind.config.js

server/src/index.js
  -> dotenv + express JSON middleware
  -> config/db.js (Mongoose connection)
  -> routes/health.js (/api/health)
```

The client and server are currently separate; the client does not call the server. Persistence is limited to the browser `localStorage` key `kdwa-theme`. There are no models, authenticated routes, CMS routes, or external service integrations in the current implementation.
