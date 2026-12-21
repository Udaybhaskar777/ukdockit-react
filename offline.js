import { createHash } from "node:crypto";
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
const paths = [
  "/index.html",
  "/manifest.webmanifest",
  "/uk192.png",
  "/uk512.png",
  ...readdirSync("dist/assets").map((name) => "/assets/" + name),
];
const hash = createHash("sha256");
for (const path of paths) hash.update(path).update(readFileSync("dist" + path));
const cache = "ukdockit-" + hash.digest("hex").slice(0, 16);
writeFileSync(
  "dist/sw.js",
  `
const cache=${JSON.stringify(cache)}
const paths=${JSON.stringify(paths)}
self.addEventListener('install',e=>e.waitUntil(caches.open(cache).then(c=>c.addAll(paths))))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  for(const name of await caches.keys()) if(name.startsWith('ukdockit-')&&name!==cache) await caches.delete(name)
  await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
  const url=new URL(e.request.url)
  if(e.request.method!=='GET'||url.origin!==self.location.origin)return
  const path=url.pathname==='/'?'/index.html':url.pathname
  if(paths.includes(path))e.respondWith(caches.open(cache).then(async c=>(await c.match(path))||fetch(e.request)))
})
`,
);
