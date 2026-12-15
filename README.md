# deno.nix

Edit data like a don.

```sh
./examples/table.js example-data.json   # table.html
./examples/blank.js example-data.json   # blank.html
```

```sh
nix run .#table -- examples/table.js example-data.json
nix run .#blank -- examples/blank.js example-data.json
```

Open http://localhost:8000.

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
