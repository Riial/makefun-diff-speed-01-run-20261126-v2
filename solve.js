// diff-speed v2: native N-API addon (diff.node) behind the same run() contract.
// run(input) returns makefun-diff 1.0.0's patch of { old, new }, exactly.
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const addon = require('./diff.node');

/** makefun-diff 1.0.0's answer for one case's input. */
export function run(input) {
  return addon.run(input);
}
