/**
 * Usage:
 *   node filterCsv.js M 18 32 output.csv save
 *   node filterCsv.js M 18 32 output.csv append
 */

const fs = require("fs");
const path = require("path");
const csv = require("csv-parser");
const createCsvWriter = require("csv-writer").createObjectCsvWriter;

// Command line args
const args = process.argv.slice(2);
if (args.length < 5) {
  console.error("Usage: node filterCsv.js <Gender> <MinAge> <MaxAge> <OutputFile> <save|append>");
  process.exit(1);
}

const [genderArg, minAgeArg, maxAgeArg, outputFileArg, modeArg] = args;
const minAge = parseInt(minAgeArg);
const maxAge = parseInt(maxAgeArg);
const mode = modeArg.toLowerCase();

if (isNaN(minAge) || isNaN(maxAge)) {
  console.error("❌ Invalid age range. Please provide valid numbers for min and max age.");
  process.exit(1);
}

const inputFile = path.join(__dirname, "voters.csv");
const outputFile = path.join(__dirname, outputFileArg);

const results = [];

fs.createReadStream(inputFile)
  .pipe(csv())
  .on("data", (row) => {
    const genderAge = row["Gender / Age"];
    if (!genderAge) return;

    const [gender, ageStr] = genderAge.split("/").map((s) => s.trim());
    const age = parseInt(ageStr);

    if (gender === genderArg && age >= minAge && age <= maxAge) {
      results.push(row);
    }
  })
  .on("end", () => {
    if (results.length === 0) {
      console.log("⚠️ No records matched the criteria.");
      return;
    }

    const headers = Object.keys(results[0]).map((key) => ({ id: key, title: key }));

    const csvWriter = createCsvWriter({
      path: outputFile,
      header: headers,
      append: mode === "append",
    });

    csvWriter.writeRecords(results).then(() => {
      console.log(
        `✅ ${results.length} record(s) ${
          mode === "append" ? "appended to" : "saved in"
        } ${outputFile}`
      );
    });
  });
