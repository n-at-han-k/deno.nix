const [script, data] = Deno.args;
if (!script || !data) {
  console.error("usage: deno run -A server.ts <page.js> <data.json>");
  Deno.exit(64);
}

const page = Deno.env.get("PAGE") ?? "table.html";
const initial = await Deno.readTextFile(data);
const pages = new Set<WebSocket>();
const replies = new Map<string, (rows: unknown) => void>();
const send = (msg: unknown) => pages.forEach((ws) => ws.send(JSON.stringify(msg)));
const file = (name: string, type: string) =>
  Deno.readFile(new URL(name, import.meta.url)).then((b) =>
    new Response(b, { headers: { "content-type": type } })
  );

Deno.serve({ port: 8000 }, async (req) => {
  const { pathname } = new URL(req.url);

  if (pathname === "/ws") {
    const { socket, response } = Deno.upgradeWebSocket(req);
    socket.onopen = () => pages.add(socket);
    socket.onclose = () => pages.delete(socket);
    socket.onmessage = ({ data }) => {
      const { id, rows } = JSON.parse(data);
      replies.get(id)?.(rows);
      replies.delete(id);
    };
    return response;
  }

  if (pathname === "/data.json" && req.method === "PUT") {
    if (!pages.size) return new Response("no page open\n", { status: 503 });
    send({ type: "import", rows: await req.json() });
    return new Response(null, { status: 204 });
  }

  if (pathname === "/data.json") {
    return new Response(initial, { headers: { "content-type": "application/json" } });
  }

  if (pathname === "/export.json") {
    if (!pages.size) return new Response("no page open\n", { status: 503 });
    const id = crypto.randomUUID();
    const reply = new Promise((resolve) => replies.set(id, resolve));
    send({ type: "export", id });
    return Response.json(await reply);
  }

  if (pathname === "/index.js") return file("./index.js", "text/javascript");
  if (pathname === "/page.js") {
    const source = await Deno.readTextFile(script);
    // Drop a hashbang, it is only there so the file can be run directly.
    return new Response(source.replace(/^#![^\n]*\n?/, ""), {
      headers: { "content-type": "text/javascript" },
    });
  }
  if (pathname === "/table.html") return file("./table.html", "text/html; charset=utf-8");
  if (pathname === "/blank.html") return file("./blank.html", "text/html; charset=utf-8");
  return file(`./${page}`, "text/html; charset=utf-8");
});
