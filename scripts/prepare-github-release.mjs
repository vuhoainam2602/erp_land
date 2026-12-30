import { readdir, mkdir, copyFile, readFile } from "node:fs/promises";
import { resolve, basename } from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";

const root = fileURLToPath(new URL("../", import.meta.url));

async function collect(directory) {
  const files = [];
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = resolve(directory, entry.name);
    if (entry.isDirectory()) files.push(...(await collect(path)));
    else if (entry.isFile()) files.push(path);
  }
  return files;
}

try {
  if (!process.argv[2] || !process.argv[3]) {
    throw new Error(
      "Usage: node scripts/prepare-github-release.mjs INPUT_DIRECTORY OUTPUT_DIRECTORY",
    );
  }
  const input = resolve(process.argv[2]);
  const output = resolve(process.argv[3]);
  // Fail rather than mixing files or metadata with a previous release.
  const files = await collect(input);
  const mac = files.filter((file) => file.endsWith(".app.tar.gz"));
  const windows = files.filter((file) => file.endsWith(".exe"));
  if (mac.length !== 1 || windows.length !== 1) {
    throw new Error(
      "Expected exactly one Universal macOS updater archive and one Windows NSIS installer.",
    );
  }
  for (const artifact of [mac[0], windows[0]]) {
    if (!(await readFile(`${artifact}.sig`, "utf8")).trim()) {
      throw new Error(`Missing signature content for ${basename(artifact)}`);
    }
  }
  const assets = files.filter(
    (file) => /\.(dmg|exe|msi|sig)$/.test(file) || file.endsWith(".app.tar.gz"),
  );
  if (new Set(assets.map((file) => basename(file))).size !== assets.length) {
    throw new Error(
      "Duplicate asset names; refusing to overwrite release files.",
    );
  }
  await mkdir(output);
  for (const file of assets)
    await copyFile(file, resolve(output, basename(file)));
  const { version } = JSON.parse(
    await readFile(resolve(root, "src-tauri/tauri.conf.json"), "utf8"),
  );
  const repository = process.env.GITHUB_REPOSITORY || "vuhoainam2602/erp_land";
  if (!/^[\w.-]+\/[\w.-]+$/.test(repository))
    throw new Error("Invalid GitHub repository.");
  const base = `https://github.com/${repository}/releases/download/v${version}/`;
  for (const [platform, artifact] of [
    ["darwin-aarch64", mac[0]],
    ["darwin-x86_64", mac[0]],
    ["windows-x86_64", windows[0]],
  ]) {
    execFileSync(
      process.execPath,
      [
        resolve(root, "scripts/prepare-release.mjs"),
        "--base-url",
        base,
        "--platform",
        platform,
        "--artifact",
        artifact,
        "--output",
        resolve(output, "latest.json"),
        "--notes",
        `ERP Land ${version}`,
      ],
      { stdio: "inherit" },
    );
  }
  console.log(
    `Prepared release v${version} for both Mac architectures and Windows x64.`,
  );
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
