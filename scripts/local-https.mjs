// Serves the production build over HTTPS at https://localhost:3010, to check
// how the built site behaves in the Storyblok Visual Editor's "Local" preview.
// For day-to-day work use `npm.cmd run dev` (hot reload, same URL).
//   npm run local          build in server mode, then serve
//   npm run local:serve    serve the existing build (no rebuild)
// Content edits update live in the editor; code changes need a rebuild.
// Certificate: mkcert -key-file .certs/localhost-key.pem -cert-file .certs/localhost.pem localhost 127.0.0.1 ::1
import fs from "node:fs";
import https from "node:https";
import next from "next";

const PORT = Number(process.env.LOCAL_HTTPS_PORT || 3010);
const certDir = ".certs";
for (const f of ["localhost.pem", "localhost-key.pem"]) {
  if (!fs.existsSync(`${certDir}/${f}`)) {
    console.error(`Missing ${certDir}/${f}. Create it with:\n  mkcert -key-file .certs/localhost-key.pem -cert-file .certs/localhost.pem localhost 127.0.0.1 ::1`);
    process.exit(1);
  }
}

const app = next({ dev: false });
const handle = app.getRequestHandler();
await app.prepare();

https
  .createServer(
    { key: fs.readFileSync(`${certDir}/localhost-key.pem`), cert: fs.readFileSync(`${certDir}/localhost.pem`) },
    (req, res) => handle(req, res)
  )
  .listen(PORT, () => console.log(`Local preview ready: https://localhost:${PORT}/`));
