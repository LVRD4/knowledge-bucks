/** Stops a build if a price, item or event in packages/content has a mistake. */
import { checkContent, content } from "../packages/content/src/index.ts";
const bad = checkContent(content);
if (bad.length) { console.error(bad.join("\n")); process.exit(1); }
