import { spawn } from "node:child_process";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";
import sharp from "sharp";

const CHROME =
  process.env.CHROME_PATH ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const PAGE = process.argv[2] ?? "http://localhost:3000";
const OUTPUT = "public/img/chinelo/duble";
const VARIANTS = [
  { name: "branco-largo", width: 1000, height: 1000 },
  { name: "branco-alto", width: 600, height: 1000 },
];
const SCALE = 1.5;
const ONLY_THE_SLIPPER = `
  const style = document.createElement("style");
  style.textContent = "*{background:transparent!important}body *{visibility:hidden!important}canvas{visibility:visible!important}";
  document.head.append(style);
`;

const profile = await mkdtemp(join(tmpdir(), "stand-in-"));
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
  await send("Emulation.setEmulatedMedia", {
    features: [{ name: "prefers-reduced-motion", value: "reduce" }],
  });
  await send("Emulation.setDefaultBackgroundColorOverride", { color: { r: 0, g: 0, b: 0, a: 0 } });
  for (const { name, width, height } of VARIANTS) {
    await send("Emulation.setDeviceMetricsOverride", {
      width,
      height,
      deviceScaleFactor: SCALE,
      mobile: false,
    });
    await send("Page.navigate", { url: PAGE });
    await sleep(12000);
    await send("Runtime.evaluate", { expression: ONLY_THE_SLIPPER });
    await sleep(1000);
    const { data } = await send("Page.captureScreenshot", { format: "png" });
    const file = join(OUTPUT, `${name}.webp`);
    const info = await sharp(Buffer.from(data, "base64"))
      .webp({ quality: 90, alphaQuality: 90 })
      .toFile(file);
    console.log(file, `${info.width}x${info.height}`, `${Math.round(info.size / 1024)} KB`);
  }
} finally {
  chrome.kill();
  await sleep(500);
  await rm(profile, { recursive: true, force: true });
}
