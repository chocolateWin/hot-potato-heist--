import { readFile, writeFile, readdir } from "node:fs/promises";
import { dirname, extname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

// 源码包为自包含结构：本脚本与 index.html、game.js、style.css 同级。
const projectDirectory = dirname(fileURLToPath(import.meta.url));

async function listFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const nested = await Promise.all(entries.map((entry) => {
    const path = join(directory, entry.name);
    return entry.isDirectory() ? listFiles(path) : [path];
  }));
  return nested.flat();
}

const mimeTypes = {
  ".png": "image/png",
  ".webp": "image/webp",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg"
};

let html = await readFile(join(projectDirectory, "index.html"), "utf8");
const style = await readFile(join(projectDirectory, "style.css"), "utf8");
let game = await readFile(join(projectDirectory, "game.js"), "utf8");

for (const assetPath of await listFiles(join(projectDirectory, "assets"))) {
  const mime = mimeTypes[extname(assetPath).toLowerCase()];
  if (!mime) continue;
  const sourcePath = relative(projectDirectory, assetPath).replaceAll("\\", "/");
  const data = await readFile(assetPath);
  const dataUrl = `data:${mime};base64,${data.toString("base64")}`;
  game = game.replaceAll(JSON.stringify(sourcePath), JSON.stringify(dataUrl));
}

html = html.replace(/<style>[\s\S]*?<\/style>/, `<style>\n${style}\n</style>`);
html = html.replace(/<script>[\s\S]*?<\/script>/, `<script>\n${game}\n</script>`);
await writeFile(join(projectDirectory, "index.html"), html, "utf8");

console.log("构建完成：index.html 已更新为内嵌全部样式、脚本和美术资源的单文件版。");
