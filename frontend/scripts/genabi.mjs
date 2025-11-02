#!/usr/bin/env node

/**
 * Generate ABI and address mapping files from Hardhat deployments
 * Automatically reads deployment records and generates frontend-ready files
 */

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Paths
const CONTRACTS_DIR = path.resolve(__dirname, "../../contracts");
const DEPLOYMENTS_DIR = path.join(CONTRACTS_DIR, "deployments");
const ARTIFACTS_DIR = path.join(CONTRACTS_DIR, "artifacts");
const FRONTEND_ABI_DIR = path.join(__dirname, "../abi");
const FRONTEND_ADDRESSES_FILE = path.join(FRONTEND_ABI_DIR, "addresses.json");

// Chain IDs
const SEPOLIA_CHAIN_ID = 11155111;
const LOCALHOST_CHAIN_ID = 31337;

// Contract name
const CONTRACT_NAME = "SignatureArt";

/**
 * Read deployment address for a specific network
 */
function getDeploymentAddress(networkName, chainId) {
  const deploymentFile = path.join(DEPLOYMENTS_DIR, networkName, `${CONTRACT_NAME}.json`);
  
  if (!fs.existsSync(deploymentFile)) {
    console.log(`  ⚠️  No deployment found for ${networkName} (chainId: ${chainId}), skipping...`);
    return null;
  }

  try {
    const deployment = JSON.parse(fs.readFileSync(deploymentFile, "utf-8"));
    return deployment.address;
  } catch (error) {
    console.error(`  ❌ Error reading deployment file for ${networkName}:`, error.message);
    return null;
  }
}

/**
 * Read ABI from artifacts
 */
function getContractABI() {
  const artifactFile = path.join(ARTIFACTS_DIR, "contracts", `${CONTRACT_NAME}.sol`, `${CONTRACT_NAME}.json`);
  
  if (!fs.existsSync(artifactFile)) {
    console.warn(`  ⚠️  Contract artifact not found: ${artifactFile}`);
    console.warn(`  ⚠️  Creating empty ABI. Please compile contracts first.`);
    return [];
  }

  try {
    const artifact = JSON.parse(fs.readFileSync(artifactFile, "utf-8"));
    return artifact.abi;
  } catch (error) {
    console.warn(`  ⚠️  Error reading contract artifact: ${error.message}`);
    console.warn(`  ⚠️  Creating empty ABI.`);
    return [];
  }
}

/**
 * Generate address mapping file
 */
function generateAddressMapping() {
  const addresses = {};

  // Ensure deployments directory exists
  if (!fs.existsSync(DEPLOYMENTS_DIR)) {
    console.log(`  ⚠️  Deployments directory not found: ${DEPLOYMENTS_DIR}`);
    return addresses;
  }

  // Collect all network subdirectories under deployments
  const networks = fs
    .readdirSync(DEPLOYMENTS_DIR, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name);

  for (const networkName of networks) {
    const deploymentFile = path.join(
      DEPLOYMENTS_DIR,
      networkName,
      `${CONTRACT_NAME}.json`
    );

    if (!fs.existsSync(deploymentFile)) {
      // No deployment record for this contract on this network
      continue;
    }

    try {
      const deployment = JSON.parse(fs.readFileSync(deploymentFile, "utf-8"));
      const address = deployment.address;
      // Prefer chainId from file, otherwise best-effort inference
      const chainIdFromFile = Number(deployment.chainId);
      const inferredChainId =
        networkName === "sepolia"
          ? SEPOLIA_CHAIN_ID
          : networkName === "localhost" || networkName === "hardhat"
          ? LOCALHOST_CHAIN_ID
          : undefined;
      const chainId = chainIdFromFile || inferredChainId;

      if (address && chainId) {
        addresses[chainId.toString()] = {
          address,
          chainId,
          chainName: networkName,
        };
        console.log(
          `  ✅ Found ${networkName} deployment: ${address} (chainId: ${chainId})`
        );
      } else {
        console.log(
          `  ⚠️  Missing address or chainId in ${deploymentFile}, skipping...`
        );
      }
    } catch (error) {
      console.error(`  ❌ Error reading ${deploymentFile}:`, error.message);
    }
  }

  // Fallback to explicit checks for common networks if nothing found
  if (Object.keys(addresses).length === 0) {
    const localhostAddress = getDeploymentAddress("localhost", LOCALHOST_CHAIN_ID);
    if (localhostAddress) {
      addresses[LOCALHOST_CHAIN_ID.toString()] = {
        address: localhostAddress,
        chainId: LOCALHOST_CHAIN_ID,
        chainName: "localhost",
      };
      console.log(`  ✅ Found localhost deployment: ${localhostAddress}`);
    }

    const hardhatAddress = getDeploymentAddress("hardhat", LOCALHOST_CHAIN_ID);
    if (hardhatAddress) {
      addresses[LOCALHOST_CHAIN_ID.toString()] = {
        address: hardhatAddress,
        chainId: LOCALHOST_CHAIN_ID,
        chainName: "hardhat",
      };
      console.log(`  ✅ Found hardhat deployment: ${hardhatAddress}`);
    }

    const sepoliaAddress = getDeploymentAddress("sepolia", SEPOLIA_CHAIN_ID);
    if (sepoliaAddress) {
      addresses[SEPOLIA_CHAIN_ID.toString()] = {
        address: sepoliaAddress,
        chainId: SEPOLIA_CHAIN_ID,
        chainName: "sepolia",
      };
      console.log(`  ✅ Found Sepolia deployment: ${sepoliaAddress}`);
    }
  }

  return addresses;
}

/**
 * Main function
 */
function main() {
  console.log("🚀 Generating ABI and address mappings...\n");

  // Ensure output directory exists
  if (!fs.existsSync(FRONTEND_ABI_DIR)) {
    fs.mkdirSync(FRONTEND_ABI_DIR, { recursive: true });
    console.log(`📁 Created directory: ${FRONTEND_ABI_DIR}`);
  }

  // Generate ABI file
  console.log("📄 Reading contract ABI...");
  const abi = getContractABI();
  const abiFile = path.join(FRONTEND_ABI_DIR, `${CONTRACT_NAME}.json`);
  fs.writeFileSync(abiFile, JSON.stringify(abi, null, 2));
  console.log(`  ✅ ABI written to: ${abiFile}`);

  // Generate address mapping
  console.log("\n📍 Reading deployment addresses...");
  const addresses = generateAddressMapping();

  if (Object.keys(addresses).length === 0) {
    console.log("  ⚠️  No deployments found. Address mapping will be empty.");
  }

  // Write address mapping file (always create, even if empty)
  fs.writeFileSync(FRONTEND_ADDRESSES_FILE, JSON.stringify(addresses, null, 2));
  console.log(`\n✅ Address mapping written to: ${FRONTEND_ADDRESSES_FILE}`);

  console.log("\n✨ Generation complete!");
}

main();

