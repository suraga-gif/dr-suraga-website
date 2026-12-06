// Blog posts and carousels saved with "Hide from website" switched on, soonest publish date first.
// Listed only on the Share kit page so Dr. Suraga can see what is waiting for his approval.
// Hidden posts are left out of Eleventy's collections, so their files are read directly here.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : path.endsWith(".md") ? [path] : [];
  });
}

function field(front, name) {
  const value = (front.match(new RegExp(`^${name}:\\s*(.+)$`, "m")) || [])[1] || "";
  return value.trim().replace(/^["']|["']$/g, "");
}

export default function () {
  return walk("src/blog")
    .map((file) => {
      const front = readFileSync(file, "utf8").split(/^---\s*$/m)[1] || "";
      if (!/^draft:\s*true\s*$/m.test(front)) return null;
      const body = readFileSync(file, "utf8").split(/^---\s*$/m).slice(2).join("---");
      return {
        title: field(front, "title") || file,
        date: field(front, "date").slice(0, 10),
        series: field(front, "series"),
        isCarousel: file.includes("/carousels/"),
        notesToFill: (body.match(/\[DR\. SURAGA:/g) || []).length,
      };
    })
    .filter(Boolean)
    .sort((a, b) => a.date.localeCompare(b.date));
}
