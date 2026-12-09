import assert from "node:assert/strict";
import test from "node:test";
import { filterVideos, newestFirst, normalizePublishedAt } from "../app/videos/video-order.mjs";

const recent = new Date("2026-09-01T00:00:00Z");
const older = new Date("2025-07-01T00:00:00Z");
const video = (id, raw, fields = {}) => ({ id, publishedAt: normalizePublishedAt(raw), ...fields });
const millis = d => ({ toDate: () => d });

test("accepts a Date and a Firestore Timestamp-shaped value", () => {
    assert.equal(normalizePublishedAt(recent).getTime(), recent.getTime());
    assert.equal(normalizePublishedAt(millis(older)).getTime(), older.getTime());
});

test("missing, malformed, or throwing dates do not break the library", () => {
    for (const value of [undefined, null, "n/a", 27, {}, new Date(NaN),
        millis(new Date(NaN)), millis("not a Date"), { toDate() { throw new Error(); } }]) {
        assert.equal(normalizePublishedAt(value), null);
    }
});

test("sorts newest first and keeps undated videos without mutating input", () => {
    const original = [video("old", older), video("missing"), video("new", millis(recent)), video("bad", "bad date")];
    assert.deepEqual(newestFirst(original).map(v => v.id), ["new", "old", "bad", "missing"]);
    assert.deepEqual(original.map(v => v.id), ["old", "missing", "new", "bad"]);
});

test("breaks equal-date and undated ties by Firestore document ID", () => {
    assert.deepEqual(newestFirst([video("d"), video("b", recent), video("a", recent), video("c")]).map(v => v.id),
        ["a", "b", "c", "d"]);
});

test("case-insensitive title and description search preserves chronological order", () => {
    const videos = newestFirst([video("old", older, { title: "Mentoring basics" }),
        video("new", recent, { description: "How MENTORING works" }), video("undated")]);
    assert.deepEqual(filterVideos(videos, "mEnToRiNg").map(v => v.id), ["new", "old"]);
    assert.deepEqual(filterVideos(videos, "unknown"), []);
    assert.deepEqual(filterVideos(videos, ""), videos);
});
