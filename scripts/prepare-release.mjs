import { readFile, writeFile, mkdir, stat } from "node:fs/promises";
import { basename, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

// Generate metadata from real, signed build output; never invent signatures.
const root = fileURLToPath(new URL("../", import.meta.url));
const args = process.argv.slice(2);
const usage =
  "Usage: pnpm release:manifest --base-url https://host/updates/0.1.0/ --platform darwin-aarch64 --artifact path/to/app.app.tar.gz [--output release/latest.json] [--notes 'Release notes']";

try {
  const options = {};
  const allowed = new Set([
    "base-url",
    "platform",
    "artifact",
    "output",
    "notes",
  ]);
  for (let index = 0; index < args.length; index += 2) {
    const key = args[index]?.replace(/^--/, "");
    if (
      !args[index]?.startsWith("--") ||
      !allowed.has(key) ||
      args[index + 1] === undefined
    ) {
      throw new Error(usage);
    }
    if (Object.hasOwn(options, key))
      throw new Error(`Duplicate option: --${key}`);
    options[key] = args[index + 1];
  }
  for (const key of ["base-url", "platform", "artifact"]) {
    if (!options[key]) throw new Error(`Missing --${key}. ${usage}`);
  }
  const base = new URL(options["base-url"]);
  if (
    base.protocol !== "https:" ||
    base.username ||
    base.password ||
    base.search ||
    base.hash
  ) {
    throw new Error(
      "Base URL must be HTTPS without credentials, a query string, or a fragment.",
    );
  }
  if (!base.pathname.endsWith("/")) base.pathname += "/";
  if (
    !/^(darwin|windows|linux)-(aarch64|x86_64|i686|armv7)$/.test(
      options.platform,
    )
  ) {
    throw new Error(
      "Unsupported platform. Example: darwin-aarch64 or windows-x86_64.",
    );
  }
  const artifact = resolve(options.artifact);
  const filename = basename(artifact);
  const os = options.platform.split("-")[0];
  const extension = {
    darwin: /\.app\.tar\.gz$/,
    windows: /\.(exe|msi)$/,
    linux: /\.AppImage$/,
  }[os];
  if (!extension.test(filename))
    throw new Error(`Wrong updater artifact type for ${os}: ${filename}`);
  const artifactInfo = await stat(artifact);
  if (!artifactInfo.isFile() || artifactInfo.size === 0)
    throw new Error("Updater artifact is empty or is not a file.");
  const signature = (await readFile(`${artifact}.sig`, "utf8")).trim();
  if (!signature) throw new Error("Signature file is empty.");
  const config = JSON.parse(
    await readFile(resolve(root, "src-tauri/tauri.conf.json"), "utf8"),
  );
  const output = resolve(options.output || "release/latest.json");
  let manifest;
  try {
    manifest = JSON.parse(await readFile(output, "utf8"));
    if (manifest.version !== config.version) {
      throw new Error(
        "Existing manifest has another version. Choose a new output path or archive the previous manifest first.",
      );
    }
    if (
      !manifest.platforms ||
      typeof manifest.platforms !== "object" ||
      Array.isArray(manifest.platforms)
    ) {
      throw new Error("Existing manifest has invalid platforms.");
    }
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
    manifest = {
      version: config.version,
      notes: "",
      pub_date: new Date().toISOString(),
      platforms: {},
    };
  }
  if (options.notes !== undefined) manifest.notes = options.notes;
  manifest.platforms[options.platform] = {
    signature,
    url: new URL(encodeURIComponent(filename), base).href,
  };
  await mkdir(dirname(output), { recursive: true });
  await writeFile(output, `${JSON.stringify(manifest, null, 2)}\n`);
  console.log(
    `Prepared ${output} for ${options.platform}, version ${config.version}.`,
  );
  console.log(
    "Upload the artifact and its .sig to the versioned base URL, then publish latest.json at the configured updater endpoint.",
  );
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
