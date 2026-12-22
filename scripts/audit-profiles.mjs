import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const catalog = JSON.parse(await readFile(path.join(root, "data/profiles-catalog.json"), "utf8"));
const assignments = JSON.parse(await readFile(path.join(root, "data/profile-assignments.json"), "utf8"));
const boundStatus = JSON.parse(await readFile(path.join(root, "data/profile-bound-status.json"), "utf8"));
const difficultyEstimates = JSON.parse(await readFile(path.join(root, "data/profile-difficulty.json"), "utf8"));
const benchmark = JSON.parse(await readFile(path.join(root, "src/generated-data.json"), "utf8"));
const benchmarkByNumber = new Map(benchmark.rows.map((row) => [row.number, row]));
const comparisonStatus = { EXACT: "matched", LOG: "matched", COND: "conditional", GAP: "open-gap" };
assert(Array.isArray(catalog.unavailableProfiles), "The catalog must list unavailable profiles.");
const unavailableProfiles = new Set(catalog.unavailableProfiles);
assert.equal(unavailableProfiles.size, catalog.unavailableProfiles.length, "Duplicate unavailable profile IDs.");
await assert.rejects(access(path.join(root, "public/profiles")), { code: "ENOENT" }, "The profiles directory must stay out of the public site.");
assert(!Object.hasOwn(catalog, "archive"), "The public catalog must not link to a profile archive.");
const ids = new Set();
const tags = new Set();
const rows = new Set();
for (const profile of catalog.profiles) {
  assert.match(profile.id, /^\d{2}$/);
  assert(!ids.has(profile.id), `Duplicate profile ${profile.id}`);
  assert(!tags.has(profile.tag), `Duplicate setting ${profile.tag}`);
  assert(profile.measure.length > 0);
  assert(!Object.hasOwn(profile, "file") && !Object.hasOwn(profile, "sha256"), `Setting ${profile.id} must not have download metadata.`);
  const difficulty = difficultyEstimates[profile.id];
  if (unavailableProfiles.has(profile.id)) {
    assert(!difficulty, `Pending profile ${profile.id} should be unrated.`);
  } else {
    assert(difficulty && Number.isInteger(difficulty.score) && difficulty.score >= 1 && difficulty.score <= 5, `Setting ${profile.id} needs a difficulty score from 1 to 5.`);
    assert(typeof difficulty.note === "string" && difficulty.note.trim(), `Setting ${profile.id} needs a difficulty rationale.`);
  }
  const bounds = boundStatus[profile.id];
  if (bounds) {
    assert(profile.sourceRows.includes(bounds.row), `Setting ${profile.id} has an unrelated bound comparison row.`);
    const expected = comparisonStatus[benchmarkByNumber.get(bounds.row)?.status];
    assert(expected && bounds.status === expected, `Review the bound status for setting ${profile.id} after the benchmark update.`);
    assert(bounds.status === "matched" || bounds.note?.trim(), `Setting ${profile.id} needs a conditional-match or gap note.`);
  } else {
    for (const row of profile.sourceRows) {
      assert(["LB?", "Unknown"].includes(benchmarkByNumber.get(row)?.status), `Setting ${profile.id} needs a bound comparison review for row ${row}.`);
    }
  }
  for (const row of profile.sourceRows) {
    assert(!rows.has(row), `Source row ${row} appears twice`);
    rows.add(row);
  }
  ids.add(profile.id);
  tags.add(profile.tag);
}
for (const [id, people] of Object.entries(assignments)) {
  assert(ids.has(id), `Assigned profile ${id} is missing`);
  assert(Array.isArray(people), `Assignments for ${id} must be an array`);
  assert.equal(new Set(people).size, people.length, `Duplicate assignee for ${id}`);
  assert(people.every((name) => typeof name === "string" && name.trim().length > 0));
}
for (const id of Object.keys(boundStatus)) assert(ids.has(id), `Bounds for unknown setting ${id}.`);
for (const id of Object.keys(difficultyEstimates)) assert(ids.has(id), `Difficulty of unknown setting ${id}.`);
for (const id of unavailableProfiles) assert(ids.has(id), `Unavailable profile ${id} is missing from the catalog.`);
assert.equal(rows.size, catalog.sourceRowsCovered);
const openCount = ids.size - Object.values(boundStatus).filter((bounds) => !bounds.status.startsWith("open-")).length;
const assignedCount = Object.values(assignments).filter((people) => people.length).length;
const unavailableCount = [...unavailableProfiles].filter((id) => !assignments[id]?.length).length;
console.log(`Topic audit passed: ${ids.size} settings, ${rows.size} source rows, ${openCount} open, ${assignedCount} assigned, ${ids.size - assignedCount - unavailableCount} unassigned, ${unavailableCount} unavailable.`);
