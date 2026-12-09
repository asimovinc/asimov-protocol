/**
 * Check that catalog.json still accounts for every alert code and reason value
 * that an earlier catalog had given out.
 *
 *   node pkg/alerts/check-history.mjs <the earlier catalog.json>
 *
 * CI runs this next to `buf breaking`, against the catalog of the commit a
 * change is based on. An earlier catalog in another format is not compared.
 */

import { readFileSync } from "node:fs";

import { CATALOG_VERSION, requireNothingForgotten } from "./schema.mjs";

const USAGE_ERROR = 2;

const readCatalog = (path) => JSON.parse(readFileSync(path, "utf8"));

const earlierPath = process.argv[2];
if (earlierPath === undefined) {
  console.error("usage: node pkg/alerts/check-history.mjs <the earlier catalog.json>");
  process.exit(USAGE_ERROR);
}

const earlier = readCatalog(earlierPath);
if (earlier.catalog_version === CATALOG_VERSION) {
  requireNothingForgotten(earlier, readCatalog(new URL("./catalog.json", import.meta.url)));
  console.log("alert history: every earlier code and reason value is accounted for");
} else {
  console.log(`alert history: not compared, the earlier catalog has format ` +
              `${earlier.catalog_version} and this one has ${CATALOG_VERSION}`);
}
