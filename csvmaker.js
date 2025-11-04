import fs from "fs";
import * as cheerio from "cheerio";

// === Step 1: Read the saved HTML ===
const html = fs.readFileSync("response.html", "utf8");

// === Step 2: Parse HTML ===
const $ = cheerio.load(html);

// === Step 3: Extract rows ===
const rows = [];
$("table tr").each((i, el) => {
  const cells = $(el)
    .find("th, td")
    .map((j, td) => $(td).text().trim().replace(/\s+/g, " "))
    .get();
  if (cells.length > 0) rows.push(cells);
});

// === Step 4: Convert to CSV format ===
if (rows.length === 0) {
  console.log("⚠️ No <table> found in response.html");
  process.exit(1);
}

const csvContent = rows
  .map(r => r.map(field => `"${field.replace(/"/g, '""')}"`).join(","))
  .join("\n");

// === Step 5: Append or create ===
const csvPath = "voters.csv";

// if the file doesn't exist → create it with headers
if (!fs.existsSync(csvPath)) {
  fs.writeFileSync(csvPath, csvContent);
  console.log(`✅ Created new voters.csv (${rows.length - 1} records)`);
} else {
  // if file exists → skip headers (first row)
  const dataToAppend = rows.slice(1) // skip header row
    .map(r => r.map(field => `"${field.replace(/"/g, '""')}"`).join(","))
    .join("\n") + "\n";
  
  fs.appendFileSync(csvPath, dataToAppend);
  console.log(`📎 Appended ${rows.length - 1} records to voters.csv`);
}
