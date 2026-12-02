
import "dotenv/config";
import { network } from "hardhat";

const { ethers } = await network.connect();

async function main() {
  const owners = [
    process.env.OWNER_1!,
    process.env.OWNER_2!,
    process.env.OWNER_3!,
  ];

  if (owners.some((owner) => !owner)) {
    throw new Error("Missing owner address in .env");
  }

  const [deployer] = await ethers.getSigners();

  console.log("Deploying from:", deployer.address);
  console.log("Owners:", owners);
  console.log("Required confirmations: 2");

  const factory = await ethers.getContractFactory("MultiSigWallet");

  const wallet = await factory.deploy(owners, 2);

  await wallet.waitForDeployment();

  const address = await wallet.getAddress();
  const deploymentTx = wallet.deploymentTransaction();

  console.log("\nMultiSigWallet deployed successfully!");
  console.log("Contract address:", address);
  console.log("Transaction hash:", deploymentTx?.hash);
  console.log("Network: Sepolia");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
