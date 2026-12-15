#!/usr/bin/env -S nix run github:n-at-han-k/deno.nix#blank --

// Example page script for blank.html: no table, just the shared state.
const { state, load, exported, subscribe } = window.table;

const pre = document.createElement("pre");
pre.style.padding = "8px";
document.body.append(pre);

subscribe(() => {
  pre.textContent = JSON.stringify(
    { header: state.header, rows: state.body, selected: [...state.selected] },
    null,
    2,
  );
});

const file = document.querySelector("#file");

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
