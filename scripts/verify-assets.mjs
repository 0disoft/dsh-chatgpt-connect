import assert from "node:assert/strict";
import {readFileSync,readdirSync} from "node:fs";
import {join} from "node:path";
const dir=process.argv[2];
const files=readdirSync(dir).filter(file=>file.endsWith(".tgz"));
assert.equal(files.length,1);
for(const file of [...files,"SHA256SUMS"])assert.ok(readFileSync(file).equals(readFileSync(join(dir,file))),"Unexpected release asset "+file);
