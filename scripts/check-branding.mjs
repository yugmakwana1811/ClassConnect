import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

const ROOTS = ["src", "docs", "design-system", "prisma", "public"];
const EXTENSIONS = new Set([
  ".ts", ".tsx", ".js", ".jsx", ".mjs", ".json", ".md", ".css",
  ".html", ".svg", ".txt", ".sql", ".yml", ".yaml", ".toml",
]);
const BRAND_PATTERN = /EduGrade(?:\\s+AI)?/g;

async function walk(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    if (entry.name === "node_modules" || entry.name === ".next") continue;
    const target = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...(await walk(target)));
    else if (EXTENSIONS.has(path.extname(entry.name).toLowerCase())) {
      files.push(target);
    }
  }
  return files;
}

const violations = [];
for (const root of ROOTS) {
  let files;
  try {
    files = await walk(root);
  } catch (error) {
    if (error && typeof error === "object" && "code" in error && error.code === "ENOENT") continue;
    throw error;
  }
  for (const file of files) {
    const content = await readFile(file, "utf8");
    const lines = content.split(/\\r?\\n/);
    lines.forEach((line, index) => {
      if (BRAND_PATTERN.test(line)) {
        violations.push(`${file}:${index + 1}: ${line.trim()}`);
      }
      BRAND_PATTERN.lastIndex = 0;
    });
  }
}

if (violations.length) {
  console.error("Legacy product branding remains in repository files:");
  console.error(violations.join("\\n"));
  process.exitCode = 1;
} else {
  console.log("Brand check passed: no legacy EduGrade product branding found.");
}
