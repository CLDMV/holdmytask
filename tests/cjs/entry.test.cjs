/**
 *
 *	@Project: @cldmv/holdmytask
 *	@Filename: tests/cjs/entry.test.cjs
 *	@Date: 2026-10-03T00:00:00-07:00 (1791010800)
 *	@Author: Nate Corcoran <CLDMV>
 *	@Email: <Shinrai@users.noreply.github.com>
 *	-----
 *	@Last modified by: Nate Corcoran <CLDMV> (Shinrai@users.noreply.github.com)
 *	@Last modified time: 2026-11-28T10:02:00-08:00 (1795888920)
 *	-----
 *	@Copyright: Copyright (c) 2013-2026 Catalyzed Motivation Inc. All rights reserved.
 *
 */

/**
 * Entry-point tests. These run under Node's own test runner (`node --test`), not Vitest:
 * Vitest loads files through its own module runner, so it cannot show whether a plain
 * `require()` of the package works the way it does for a CommonJS consumer. `test:cjs`
 * builds dist/ first and runs this file with --conditions=holdmytask-dev.
 */
"use strict";

const { test } = require("node:test");
const assert = require("node:assert/strict");
const { spawnSync } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");

const repoRoot = path.resolve(__dirname, "../..");

const ESM_KEYS = [
	"HoldMyTask",
	"Queue",
	"QueueManager",
	"TaskManager",
	"TaskProcessor",
	"TaskQueue",
	"createHoldMyTask",
	"createQueue",
	"createTaskManager",
	"createTaskProcessor",
	"default",
	"queue"
];
const FACTORIES = ["createHoldMyTask", "createQueue", "createTaskManager", "createTaskProcessor"];

/**
 * Checks the generic shim's shape: the module object (not the class), with the same
 * values as the ESM entry under every name, plus __esModule.
 * @param {object} required - What require() returned.
 * @param {object} esm - The ESM namespace of the sibling index.mjs.
 */
function assertSameShape(required, esm) {
	assert.equal(typeof required, "object");
	assert.deepEqual(Object.keys(esm).sort(), ESM_KEYS);
	assert.deepEqual(
		Object.keys(required)
			.filter((key) => key !== "__esModule")
			.sort(),
		ESM_KEYS
	);
	assert.equal(required.default, required.HoldMyTask);
	for (const key of FACTORIES) assert.equal(typeof required[key], "function", key);
	for (const key of ESM_KEYS) assert.equal(required[key], esm[key], key);
	// Several distinct values: the shim must hand back the module object untouched, not decorate the class.
	assert.ok(!Object.hasOwn(required.HoldMyTask, "default"), "HoldMyTask must not gain a .default property");
	assert.ok(!Object.hasOwn(required.HoldMyTask, "createQueue"), "HoldMyTask must not gain the factories");
}

test("dist: require() returns the module object with the same values as import", async () => {
	const required = require("../../dist/index.cjs");
	const esm = await import("../../dist/index.mjs");
	assertSameShape(required, esm);

	// Cheap smoke call - no timers running (autoStart: false), destroy immediately.
	const { HoldMyTask } = required;
	const instance = new HoldMyTask({ autoStart: false });
	assert.ok(instance instanceof HoldMyTask);
	assert.equal(HoldMyTask.name, "HoldMyTask");
	instance.destroy();
	assert.ok((await esm.createQueue({ autoStart: false })) instanceof HoldMyTask);
});

test("src: src/index.cjs loads from source with the same shape", async () => {
	const required = require("../../src/index.cjs");
	const esm = await import("../../src/index.mjs");
	assertSameShape(required, esm);
});

test("dist/index.cjs is a verbatim copy of src/index.cjs", () => {
	assert.equal(
		fs.readFileSync(path.join(repoRoot, "dist/index.cjs"), "utf8"),
		fs.readFileSync(path.join(repoRoot, "src/index.cjs"), "utf8")
	);
});

test("require() fails with a clear message where Node.js has no require(esm)", () => {
	// --no-experimental-require-module turns require(esm) off, which is what Node.js
	// versions before 20.19 / 22.12 look like to the entry.
	const res = spawnSync(process.execPath, ["--no-experimental-require-module", "-e", "require('./dist/index.cjs')"], {
		cwd: repoRoot,
		encoding: "utf8"
	});

	assert.notEqual(res.status, 0);
	assert.match(res.stderr, /ERR_REQUIRE_ESM/);
	assert.match(res.stderr, /require\(\) needs Node\.js \^20\.19\.0 or >=22\.13\.0/);
	assert.match(res.stderr, /import\(\)/);
});

test("the holdmytask-dev condition routes require() and import() of the package to src/", async () => {
	// This file runs with --conditions=holdmytask-dev (package.json "test:cjs"), so the
	// package's self-reference resolves through that branch of the "." export.
	assert.equal(require.resolve("@cldmv/holdmytask"), path.join(repoRoot, "src", "index.cjs"));
	assert.equal(require("@cldmv/holdmytask"), require("../../src/index.cjs"));
	const esm = await import("@cldmv/holdmytask");
	assert.equal(esm.HoldMyTask, (await import("../../src/index.mjs")).HoldMyTask);
});

test("dist/main.mjs re-exports dist/index.mjs instead of carrying a second copy", () => {
	const alias = fs.readFileSync(path.join(repoRoot, "dist/main.mjs"), "utf8");
	assert.match(alias, /from\s*["']\.\/index\.mjs["']/);
	assert.doesNotMatch(alias, /class HoldMyTask/);
	assert.ok(alias.length < 1024, `dist/main.mjs is ${alias.length} bytes`);
});

/**
 * Runs an ESM snippet from the repo root with a scrubbed environment (no CI flags or
 * NODE_OPTIONS leaking in from the machine running the suite).
 * @param {string[]} nodeArgs - Extra node CLI flags.
 * @param {string} code - Module source to evaluate.
 * @returns {import("node:child_process").SpawnSyncReturns<string>} The child's result.
 */
function runModule(nodeArgs, code) {
	return spawnSync(process.execPath, [...nodeArgs, "--input-type=module", "-e", code], {
		cwd: repoRoot,
		env: { PATH: process.env.PATH },
		encoding: "utf8"
	});
}

test("the deprecated ./main alias warns once and exports the root's objects (dist)", () => {
	// dist/ is loaded by path, so no condition is needed.
	const ok = runModule(
		[],
		`const a = await import("./dist/main.mjs"); await import("./dist/main.mjs");
		const root = await import("./dist/index.mjs");
		if (a.HoldMyTask !== root.HoldMyTask || a.default !== root.default) process.exit(2);
		console.log(JSON.stringify(Object.keys(a).sort()));`
	);
	assert.equal(ok.status, 0, ok.stderr);
	assert.deepEqual(JSON.parse(ok.stdout), ESM_KEYS);
	assert.equal(ok.stderr.match(/CLDMV_HOLDMYTASK_MAIN/g)?.length, 1, ok.stderr);
	assert.match(ok.stderr, /DeprecationWarning: "@cldmv\/holdmytask\/main" is deprecated; import "@cldmv\/holdmytask" instead\./);
});
