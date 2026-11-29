import test from "node:test";
import assert from "node:assert/strict";
import { mkdir, mkdtemp, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { join, relative, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import ts from "typescript";

const execute = promisify(execFile);

test("compiled Node API resolves its JavaScript imports and rejects GET before delivery", async () => {
  const root = resolve(".");
  const configuration = ts.readConfigFile(join(root, "tsconfig.json"), ts.sys.readFile);
  assert.equal(configuration.error, undefined);
  const converted = ts.convertCompilerOptionsFromJson(configuration.config.compilerOptions, root);
  assert.deepEqual(converted.errors, []);
  // The production artifact must work even when import rewriting is disabled.
  const options = { ...converted.options, target: ts.ScriptTarget.ES2022,
    module: ts.ModuleKind.ESNext, rewriteRelativeImportExtensions: false };
  const cache = join(root, "node_modules", ".cache");
  await mkdir(cache, { recursive: true });
  const output = await mkdtemp(join(cache, "lead-runtime-"));
  try {
    // Source-only node --test runs do not exercise emitted .js import paths.
    for (const directory of ["api", "server", "shared"]) {
      for (const filename of await readdir(join(root, directory))) {
        if (!filename.endsWith(".ts")) continue;
        const source = join(root, directory, filename);
        const compiled = ts.transpileModule(await readFile(source, "utf8"), {
          compilerOptions: options, fileName: source, reportDiagnostics: true,
        });
        assert.ok(!(compiled.diagnostics ?? []).some((item) => item.category === ts.DiagnosticCategory.Error),
          `Compilation failed for ${relative(root, source)}`);
        const destination = join(output, directory, filename.replace(/\.ts$/, ".js"));
        await mkdir(join(output, directory), { recursive: true });
        await writeFile(destination, compiled.outputText);
      }
    }
    await writeFile(join(output, "package.json"), '{"type":"module"}');
    const entryUrl = pathToFileURL(join(output, "api", "lead.js")).href;
    // Run a fresh plain Node process so tsx cannot mask a broken emitted import.
    const script = `
      let requests = 0;
      globalThis.fetch = async () => {
        requests += 1;
        throw new Error("Network is disabled in this compiled-entry test");
      };
      const { default: entry } = await import(${JSON.stringify(entryUrl)});
      const response = await entry.fetch(new Request("https://arzu.com.kz/api/lead"));
      console.log(JSON.stringify({ status: response.status, allow: response.headers.get("Allow"),
        body: await response.json(), requests }));
    `;
    const { stdout } = await execute(process.execPath, ["--input-type=module", "--eval", script], {
      env: { ...process.env, NODE_OPTIONS: "" }, timeout: 10_000,
    });
    assert.deepEqual(JSON.parse(stdout), { status: 405, allow: "POST", body: { ok: false }, requests: 0 });
  } finally {
    await rm(output, { recursive: true, force: true });
  }
});
