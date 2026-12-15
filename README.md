# deno.nix

A tiny Deno server that serves a page, keeps its state in sync over a websocket,
and loads the page script and data from files you pass in.

```sh
nix run . -- table.js example-data.json          # table.html
nix run .#blank -- table.js example-data.json    # blank.html
```

- **first argument** – a JavaScript file loaded into the page (`/page.js`). It
  gets `window.table`, with the shared `state`, `load(rows)`, `exported()`,
  `send(message)` and `subscribe(fn)`.
- **second argument** – a data file served at `/data.json`: a JSON array of rows,
  where the first row is the header.

Open http://localhost:8000.

`table.html` renders the data with `<regular-table>`, `blank.html` only has the
open/save buttons. `table.js` wires the data up to both, but any script works.

## Import / export

```sh
# import
curl -X PUT --data-binary @example-data.json localhost:8000/data.json

# export (header + ticked rows)
curl localhost:8000/export.json
```

## Endpoints

- `curl localhost:8000/`
- `curl localhost:8000/index.js` – the shared state + websocket code
- `curl localhost:8000/page.js` – the page script passed on the command line
- `curl localhost:8000/data.json`
- `curl localhost:8000/export.json`
- `curl -X PUT --data-binary @example-data.json localhost:8000/data.json`
