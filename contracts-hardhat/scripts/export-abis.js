const fs = require("fs");
const path = require("path");

const names = ["WETH", "SwapToken", "PKRX", "SwapChainPool"];
const outDir = path.join(__dirname, "..", "abis");
fs.mkdirSync(outDir, { recursive: true });

for (const n of names) {
  const file = path.join(__dirname, "..", "artifacts", "contracts", `${n}.sol`, `${n}.json`);
  const abi = JSON.parse(fs.readFileSync(file)).abi;
  fs.writeFileSync(path.join(outDir, `${n}.json`), JSON.stringify(abi, null, 2));
}
console.log("ABIs exported to /abis");