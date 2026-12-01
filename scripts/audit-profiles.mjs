import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const catalog = JSON.parse(await readFile(path.join(root, "data/profiles-catalog.json"), "utf8"));
const assignments = JSON.parse(await readFile(path.join(root, "data/profile-assignments.json"), "utf8"));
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
assert.equal(rows.size, catalog.sourceRowsCovered);
console.log(`Topic audit passed: ${ids.size} settings, ${rows.size} source rows, ${Object.values(assignments).filter((people) => people.length).length} assigned.`);
