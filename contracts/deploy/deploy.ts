import { DeployFunction } from "hardhat-deploy/types";
import { HardhatRuntimeEnvironment } from "hardhat/types";
import fs from "fs";
import path from "path";

const func: DeployFunction = async function (hre: HardhatRuntimeEnvironment) {
  const { deployer } = await hre.getNamedAccounts();
  const { deploy } = hre.deployments;

  const deployedSignatureArt = await deploy("SignatureArt", {
    from: deployer,
    log: true,
  });

  console.log(`SignatureArt contract: `, deployedSignatureArt.address);

  // Persist a minimal deployment artifact for frontend consumption
  try {
    const networkName = hre.network.name;
    const chainId = hre.network.config.chainId;

    const deploymentsDir = path.join(__dirname, "..", "deployments", networkName);
    if (!fs.existsSync(deploymentsDir)) {
      fs.mkdirSync(deploymentsDir, { recursive: true });
    }

    const outputFile = path.join(deploymentsDir, "SignatureArt.json");
    const payload = {
      address: deployedSignatureArt.address,
      chainId,
      networkName,
      updatedAt: new Date().toISOString(),
    };

    fs.writeFileSync(outputFile, JSON.stringify(payload, null, 2), { encoding: "utf-8" });
    console.log(`Saved deployment file: ${outputFile}`);
  } catch (err) {
    console.warn("Warning: failed to write deployments file for frontend:", (err as Error)?.message);
  }
};
export default func;
func.id = "deploy_signatureArt"; // id required to prevent reexecution
func.tags = ["SignatureArt"];

