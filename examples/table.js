#!/usr/bin/env -S nix run github:n-at-han-k/deno.nix#table --

// Example page script: renders the shared state with <regular-table>.
const { state, load, exported, subscribe } = window.table;

const table = document.querySelector("regular-table");
const file = document.querySelector("#file");

table.setDataListener((x0, y0, x1, y1) => ({
  num_rows: state.body.length,
  num_columns: state.columns.length,
  row_headers: state.body.slice(y0, y1).map((_, i) => [y0 + i]),
  column_headers: state.header.slice(x0, x1).map((name) => [name]),
  data: state.columns.slice(x0, x1).map((col) => col.slice(y0, y1)),
}));

table.addStyleListener(() => {
  for (const th of table.querySelectorAll("tbody th")) {
    const box = document.createElement("input");
    box.type = "checkbox";
    box.checked = state.selected.has(table.getMeta(th).y);
    th.replaceChildren(box);
  }
});

table.addEventListener("click", (e) => {
  const th = e.target.closest("tbody th");
  if (!th) return;
  const y = table.getMeta(th).y;
  if (!state.selected.delete(y)) state.selected.add(y);
  table.draw();
});

subscribe(() => table.draw());

// file buttons
document.querySelector("#open").addEventListener("click", () => file.click());

file.addEventListener("change", async () => {
  load(JSON.parse(await file.files[0].text()));
  file.value = "";
});

document.querySelector("#save").addEventListener("click", async () => {
  const handle = await showSaveFilePicker({
    suggestedName: `output-${new Date().toISOString().replaceAll(":", "-")}.json`,
  });
  const out = await handle.createWritable();
  await out.write(JSON.stringify(exported(), null, 2) + "\n");
  await out.close();
});
