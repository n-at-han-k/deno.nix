// Shared page state, kept in sync with the Deno server over a websocket.
export const state = {
  header: [],
  body: [],
  columns: [],
  selected: new Set(),
};

const listeners = new Set();

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

function notify() {
  for (const fn of listeners) fn(state);
}

// Replace the state with a JSON array of rows (the first row is the header).
export function load(rows) {
  [state.header = [], ...state.body] = rows;
  state.columns = state.header.map((_, c) => state.body.map((row) => row[c]));
  state.selected.clear();
  notify();
  return state;
}

// The header plus the rows ticked in `state.selected`.
export function exported() {
  return state.header.length
    ? [state.header, ...state.body.filter((_, y) => state.selected.has(y))]
    : [];
}

const ws = new WebSocket(`ws://${location.host}/ws`);

export function send(message) {
  ws.send(JSON.stringify(message));
}

ws.onmessage = ({ data }) => {
  const message = JSON.parse(data);
  if (message.type === "import") load(message.rows);
  if (message.type === "export") send({ id: message.id, rows: exported() });
};

// Convenience handle for page scripts that are not modules.
window.table = { state, load, exported, send, subscribe };

fetch("/data.json").then((res) => res.json()).then(load);
