const crypto = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");

const root = __dirname;
const manifestPath = path.join(root, "data", "hsk-source-manifest.json");
const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
const strict = process.argv.includes("--strict");
const failures = [];
const pending = [];

function assert(condition, message) {
  if (!condition) {
    failures.push(message);
  }
}

function orderedHash(words) {
  return crypto
    .createHash("sha256")
    .update(words.map((word) => word.hanzi).join("\n"))
    .digest("hex");
}

assert(manifest.schemaVersion === 1, "Manifest schemaVersion must be 1.");
assert(
  manifest.alignment.officialTotal === 5000,
  "Official manifest total must be 5,000."
);
assert(
  manifest.alignment.status === "aligned",
  "Alignment status must be aligned after every level matches."
);

let currentTotal = 0;

for (let level = 1; level <= 6; level += 1) {
  const levelKey = `hsk${level}`;
  const levelManifest = manifest.levels[levelKey];
  const curriculumPath = path.join(root, "data", `${levelKey}.json`);
  const curriculum = JSON.parse(fs.readFileSync(curriculumPath, "utf8"));
  const officialPath = path.join(
    root,
    "data",
    `official-${levelKey}-2015.json`
  );
  const official = JSON.parse(fs.readFileSync(officialPath, "utf8"));
  const words = curriculum.units
    .flatMap((unit) => unit.words || [])
    .sort((left, right) => left.officialOrder - right.officialOrder);

  assert(levelManifest, `${levelKey} is missing from the source manifest.`);
  if (!levelManifest) {
    continue;
  }
  assert(
    official.words.length === levelManifest.officialCount,
    `${levelKey} official extract has ${official.words.length} words; expected ${levelManifest.officialCount}.`
  );
  assert(
    orderedHash(
      official.words.map(function (hanzi) {
        return { hanzi };
      })
    ) === levelManifest.officialOrderedSha256,
    `${levelKey} official extract hash does not match the manifest.`
  );

  currentTotal += words.length;
  assert(
    curriculum.source?.url === manifest.officialSource.url,
    `${levelKey} does not point to the official 2015 workbook.`
  );
  assert(
    curriculum.source?.version === manifest.officialSource.version,
    `${levelKey} does not record source version 2015.`
  );
  assert(
    words.length === levelManifest.currentCount,
    `${levelKey} has ${words.length} words; expected ${levelManifest.currentCount}.`
  );
  assert(
    words[0]?.officialOrder === levelManifest.officialOrderStart,
    `${levelKey} begins at officialOrder ${words[0]?.officialOrder}; expected ${levelManifest.officialOrderStart}.`
  );
  assert(
    words.at(-1)?.officialOrder === levelManifest.officialOrderEnd,
    `${levelKey} ends at officialOrder ${words.at(-1)?.officialOrder}; expected ${levelManifest.officialOrderEnd}.`
  );

  for (let index = 0; index < words.length; index += 1) {
    const expectedOrder = levelManifest.officialOrderStart + index;
    assert(
      words[index].officialOrder === expectedOrder,
      `${levelKey} is missing or duplicating officialOrder ${expectedOrder}.`
    );
  }

  const currentHash = orderedHash(words);
  const expectedStatus =
    levelManifest.alignmentStatus || "migration-pending";
  assert(
    currentHash === levelManifest.currentSnapshotSha256,
    `${levelKey} changed since the official-source comparison; regenerate the comparison before updating its snapshot hash.`
  );
  assert(
    curriculum.source?.alignmentStatus === expectedStatus,
    `${levelKey} source status must be ${expectedStatus}.`
  );

  if (currentHash !== levelManifest.officialOrderedSha256) {
    assert(
      expectedStatus === "migration-pending",
      `${levelKey} cannot be marked aligned while its ordered hash differs.`
    );
    pending.push(
      `${levelKey.toUpperCase()}: ${levelManifest.normalizedMissingCount} normalized official entries missing and ${levelManifest.normalizedExtraCount} legacy entries extra`
    );
  } else {
    assert(
      expectedStatus === "aligned",
      `${levelKey} matches the official hash and should be marked aligned.`
    );
  }
}

assert(
  currentTotal === manifest.alignment.currentTotal,
  `Current curriculum total is ${currentTotal}; manifest records ${manifest.alignment.currentTotal}.`
);

if (failures.length) {
  console.error("Official HSK source audit failed:");
  failures.forEach((failure) => console.error(`- ${failure}`));
  process.exitCode = 1;
} else {
  console.log(
    `Official source metadata and snapshot integrity passed for ${currentTotal.toLocaleString()} words.`
  );
  console.log(
    `Baseline: ${manifest.officialSource.name} · workbook SHA-256 ${manifest.officialSource.sha256}`
  );
}

if (pending.length) {
  console.log("Official membership alignment remains migration-pending:");
  pending.forEach((item) => console.log(`- ${item}`));
  console.log(
    "Live IDs, lessons, and learner progress were intentionally preserved. Use --strict to enforce the future release gate."
  );
  if (strict) {
    process.exitCode = 1;
  }
} else {
  console.log("All six levels match the official ordered hashes.");
}
