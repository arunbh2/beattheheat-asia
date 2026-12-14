#!/usr/bin/env node
// sx500: the one command to pick the programme up again, in any session. It checks the frozen baseline, assembles the
// batches, runs the reconciliation test and prints STATUS.md, which ends with the next exact action. It starts no
// background job and fetches nothing from outside except Europe PMC when stage.js is asked to (it is not run here).
// Usage: node research/2026-12/solutions-500/resume.js
"use strict";
const { execFileSync } = require("child_process"), path = require("path");
const run = f => execFileSync(process.execPath, [path.join(__dirname, f)], { stdio: "inherit" });
run("baseline.js"); run("assemble.js"); run("reconcile.js");
