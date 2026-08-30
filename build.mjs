import { readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const projectDirectory = dirname(fileURLToPath(import.meta.url));
const packageJson = JSON.parse(await readFile(join(projectDirectory, "package.json"), "utf8"));
const version = packageJson.version;

let html = await readFile(join(projectDirectory, "index.html"), "utf8");
const stylesheet = `  <link rel="stylesheet" href="/style.css?v=${version}">`;
const script = `  <script src="/game.js?v=${version}" defer></script>`;
const homePreload = "  <link rel=\"preload\" as=\"image\" href=\"/assets/ui/tavern-home.webp\" type=\"image/webp\" fetchpriority=\"high\">";

const stylePattern = /  <style>[\s\S]*?<\/style>|  <link rel="stylesheet" href="\/style\.css\?v=[^"]+">/;
const scriptPattern = /  <script>[\s\S]*?<\/script>|  <script src="\/game\.js\?v=[^"]+" defer><\/script>/;

if (!stylePattern.test(html)) throw new Error("index.html 中未找到可替换的样式入口");
if (!scriptPattern.test(html)) throw new Error("index.html 中未找到可替换的脚本入口");

html = html.replace(stylePattern, stylesheet);
html = html.replace(scriptPattern, script);
if (!html.includes("/assets/ui/tavern-home.webp")) {
  html = html.replace(stylesheet, `${homePreload}\n${stylesheet}`);
}
await writeFile(join(projectDirectory, "index.html"), html, "utf8");

console.log(`构建完成：已生成分文件、可缓存的 Web 版本 v${version}。`);
