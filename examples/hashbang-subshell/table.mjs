// Emits the rows the table viewer loads: a JSON array whose first row is the
// header. Anything that prints such an array works; this one reuses the repo's
// example data and adds a computed rank column to show it is generated, not
// just echoed.
import { readFile } from "node:fs/promises";

const rows = JSON.parse(
  await readFile(new URL("../../example-data.json", import.meta.url), "utf8"),
);
const [header, ...body] = rows;

console.log(
  JSON.stringify(
    [
      [...header, "rank"],
      ...body.map((row, i) => [...row, i + 1]),
    ],
    null,
    2,
  ),
);
