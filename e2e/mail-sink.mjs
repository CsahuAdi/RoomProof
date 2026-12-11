// A stand-in for Resend's send-email endpoint, for end-to-end tests.
// POST /emails stores a message; GET /emails?to=… lists them; DELETE /emails clears.
import { createServer } from "node:http";

const port = Number(process.env.MAIL_SINK_PORT ?? 3999);
let outbox = [];

createServer((req, res) => {
  const url = new URL(req.url ?? "/", `http://localhost:${port}`);
  const reply = (status, body) => {
    res.writeHead(status, { "Content-Type": "application/json" });
    res.end(JSON.stringify(body));
  };

  if (url.pathname !== "/emails") return reply(200, { ok: true });
  if (req.method === "DELETE") {
    outbox = [];
    return reply(200, { ok: true });
  }
  if (req.method === "GET") {
    const to = url.searchParams.get("to");
    return reply(200, to ? outbox.filter((m) => m.to.includes(to)) : outbox);
  }
  if (req.method === "POST") {
    if (!req.headers.authorization?.startsWith("Bearer ")) return reply(401, { message: "Missing API key" });
    let raw = "";
    req.on("data", (chunk) => (raw += chunk));
    req.on("end", () => {
      const message = JSON.parse(raw);
      outbox.push({ ...message, receivedAt: new Date().toISOString() });
      reply(200, { id: `sink_${outbox.length}` });
    });
    return;
  }
  reply(405, { message: "Method not allowed" });
}).listen(port, () => console.log(`mail sink on :${port}`));
