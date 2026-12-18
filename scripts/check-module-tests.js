// Every module under app/modules/ ships with tests: a tests/ folder holding
// at least one *.test.ts or *.test.tsx file. A module is behaviour behind an
// entry point a test can call; one with no test is a module nobody checks.
import { readdirSync, existsSync, statSync } from "node:fs";
import { join } from "node:path";

const root = "app/modules";
const isTest = (name) => /\.test\.tsx?$/.test(name);

const hasTest = (dir) =>
  readdirSync(dir, { withFileTypes: true }).some((entry) =>
    entry.isDirectory() ? hasTest(join(dir, entry.name)) : isTest(entry.name)
  );

const untested = readdirSync(root)
  .filter((name) => statSync(join(root, name)).isDirectory())
  .filter((name) => {
    const tests = join(root, name, "tests");
    return !existsSync(tests) || !hasTest(tests);
  });

if (untested.length > 0) {
  for (const name of untested) {
    console.error(
      `✖ ${root}/${name} has no tests. Add ${root}/${name}/tests/<name>.test.ts that calls the module through its entry point.`
    );
  }
  process.exit(1);
}
