// scripts/deploy.js
// Run: npx hardhat run scripts/deploy.js --network arcTestnet

const hre = require("hardhat");

// ─── Arc Testnet USDC address ─────────────────────────────────────────────────
// Get the real address from https://docs.arc.network or the Circle faucet page
// This is a placeholder — update before deploying
const USDC_ADDRESS = "0x1c7D4B196Cb0C7B01d743Fbc6116a902379C7238";

async function main() {
  const [deployer] = await hre.ethers.getSigners();

  console.log("Deploying ArcGig...");
  console.log("Deployer:", deployer.address);
  console.log("USDC:", USDC_ADDRESS);
  console.log("Network:", hre.network.name);

  const ArcGig = await hre.ethers.getContractFactory("ArcGig");
  const arcgig = await ArcGig.deploy(USDC_ADDRESS);
  await arcgig.waitForDeployment();

  const address = await arcgig.getAddress();
  console.log("\n✅ ArcGig deployed to:", address);
  console.log("\n👉 Update CONTRACTS.ARCGIG in frontend/src/utils/constants.js:");
  console.log(`   ARCGIG: "${address}"`);
  console.log("\n👉 Verify on ArcScan:");
  console.log(`   https://testnet.arcscan.app/address/${address}`);
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
