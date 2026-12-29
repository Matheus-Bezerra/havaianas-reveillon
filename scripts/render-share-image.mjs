import { spawn } from "node:child_process";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";
import sharp from "sharp";

const CHROME =
  process.env.CHROME_PATH ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const PAGE = process.argv[2] ?? "http://localhost:3000";
const OUTPUT = "src/app/opengraph-image.jpg";
const SIZE = { width: 1200, height: 630 };
const FRAME = `
  const style = document.createElement("style");
  style.textContent = "::-webkit-scrollbar{display:none}nextjs-portal{display:none}div:has(>div>h1){justify-content:center!important;align-items:center!important;bottom:18px!important}h1{font-size:2.5rem!important}";
  document.head.append(style);
`;

const profile = await mkdtemp(join(tmpdir(), "share-"));
const chrome = spawn(CHROME, [
  "--headless=new",
  "--remote-debugging-port=0",
  "--use-angle=metal",
  "--hide-scrollbars",
  `--user-data-dir=${profile}`,
  "about:blank",
]);

async function debuggingPort() {
  for (let attempt = 0; attempt < 200; attempt++) {
    try {
      const [port] = (await readFile(join(profile, "DevToolsActivePort"), "utf8")).split("\n");
      return port;
    } catch {
      await sleep(100);
    }
  }
  throw new Error("Chrome did not start");
}

async function connect() {
  const port = await debuggingPort();
  const targets = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
  const socket = new WebSocket(
    targets.find((target) => target.type === "page").webSocketDebuggerUrl,
  );
  await new Promise((resolve) => socket.addEventListener("open", resolve, { once: true }));
  const pending = new Map();
  let next = 0;
  socket.addEventListener("message", ({ data }) => {
    const message = JSON.parse(data);
    pending.get(message.id)?.(message.result);
    pending.delete(message.id);
  });
  return (method, params = {}) =>
    new Promise((resolve) => {
      pending.set(++next, resolve);
      socket.send(JSON.stringify({ id: next, method, params }));
    });
}

try {
  const send = await connect();
  await send("Emulation.setDeviceMetricsOverride", {
    ...SIZE,
    deviceScaleFactor: 1,
    mobile: false,
  });
  await send("Page.navigate", { url: PAGE });
  await sleep(12000);
  await send("Runtime.evaluate", { expression: FRAME });
  await sleep(1500);
  const { data } = await send("Page.captureScreenshot", { format: "png" });
  const info = await sharp(Buffer.from(data, "base64"))
    .jpeg({ quality: 88, mozjpeg: true })
    .toFile(OUTPUT);
  console.log(OUTPUT, `${info.width}x${info.height}`, `${Math.round(info.size / 1024)} KB`);
} finally {
  chrome.kill();
  await sleep(500);
  await rm(profile, { recursive: true, force: true });
}
