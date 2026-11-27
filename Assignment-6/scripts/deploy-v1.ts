import { network } from "hardhat";
import { parseUnits } from "ethers";

const { ethers } = await network.connect();

async function main() {
    const [deployer] = await ethers.getSigners();

    console.log("Deploying with account:", deployer.address);

    const initialSupply = parseUnits("1000000", 18);

    const V1 = await ethers.getContractFactory("MyTokenV1");

    const v1 = await V1.deploy();

    await v1.waitForDeployment();

    const implementationAddress = await v1.getAddress();

    console.log("V1 implementation:", implementationAddress);

    const Proxy = await ethers.getContractFactory("MyTokenProxy");

    const initData = V1.interface.encodeFunctionData(
        "initialize",
        [initialSupply]
    );

    const proxy = await Proxy.deploy(
        implementationAddress,
        initData
    );

    await proxy.waitForDeployment();

    const proxyAddress = await proxy.getAddress();

    console.log("Proxy address:", proxyAddress);

    const token = V1.attach(proxyAddress);

    const balance = await token.balanceOf(deployer.address);

    console.log(
        "Initial balance:",
        ethers.formatUnits(balance, 18)
    );
}

main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});