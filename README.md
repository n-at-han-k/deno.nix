# deno.nix

A tiny Deno server that serves a page, keeps its state in sync over a websocket,
and loads the page script and data from files you pass in.

```sh
./examples/table.js example-data.json   # table.html
./examples/blank.js example-data.json   # blank.html
```

Each example is a single file: a page script with a `nix run` hashbang, so it
starts the server with itself as the page script and the JSON file you pass as
the data. The hashbang points at the published flake; to use the local checkout
instead:

```sh
nix run .#table -- examples/table.js example-data.json
nix run .#blank -- examples/blank.js example-data.json
```

- **first argument** – a JavaScript file loaded into the page (`/page.js`). It
  gets `window.table`, with the shared `state`, `load(rows)`, `exported()`,
  `send(message)` and `subscribe(fn)`.
- **second argument** – a data file served at `/data.json`: a JSON array of rows,
  where the first row is the header.

Open http://localhost:8000.

`table.html` renders the data with `<regular-table>`, `blank.html` only has the
open/save buttons. `examples/table.js` and `examples/blank.js` wire the data up
to each, but any script works.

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
