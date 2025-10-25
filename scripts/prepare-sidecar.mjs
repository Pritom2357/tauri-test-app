import { execSync } from "node:child_process";
import { existsSync, mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join, resolve } from "node:path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const projectRoot = resolve(__dirname, "..");
const serverDir = join(projectRoot, "server");
const binariesDir = join(projectRoot, "src-tauri", "binaries");
const sidecarFileName = "express-sidecar-x86_64-pc-windows-msvc.exe";
const sidecarOutput = join(binariesDir, sidecarFileName);

function run(command, { allowFail = false } = {}) {
  try {
    execSync(command, { stdio: "inherit" });
    return true;
  } catch (error) {
    if (!allowFail) {
      throw error;
    }
    return false;
  }
}

function quoted(path) {
  return `"${path}"`;
}

function powershellLiteral(path) {
  const safe = path.replace(/'/g, "''");
  return `'${safe}'`;
}

console.log("[sidecar] Ensuring server dependencies are installed...");
run(`npm install --prefix ${quoted(serverDir)}`);

console.log("[sidecar] Killing existing sidecar processes if any...");
run(`taskkill /IM express-sidecar.exe /F`, { allowFail: true });
run(`taskkill /IM ${sidecarFileName} /F`, { allowFail: true });

if (!existsSync(binariesDir)) {
  mkdirSync(binariesDir, { recursive: true });
}

console.log("[sidecar] Building fresh sidecar binary with pkg...");
const pkgCommand = `npx pkg ${quoted(join(serverDir, "index.js"))} --target node18-win-x64 --output ${quoted(sidecarOutput)}`;
run(pkgCommand);

console.log("[sidecar] Clearing read-only attribute (if present)...");
run(`attrib -R ${quoted(sidecarOutput)}`, { allowFail: true });

console.log("[sidecar] Removing Windows download block (if set)...");
const unblockCommand = `powershell -NoProfile -ExecutionPolicy Bypass -Command "if (Test-Path ${powershellLiteral(sidecarOutput)}) { Unblock-File -LiteralPath ${powershellLiteral(sidecarOutput)} }"`;
run(unblockCommand, { allowFail: true });

console.log("[sidecar] Sidecar prepared at", sidecarOutput);
