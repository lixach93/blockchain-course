import { network } from "hardhat";
import { formatUnits } from "ethers";

const { ethers } = await network.connect();

async function main() {
    const [owner] = await ethers.getSigners();

    const proxyAddress =
        "0x2e25B778e34f9daB9610f050C55417C27fA79389";

    const recipientAddress =
        "0x1Cf017a22d7f4C547774fcEa32D37bd544FaaC8F";

    console.log("Upgrade owner:", owner.address);

    // 1. Connect to the existing Proxy using V1 ABI
    const tokenV1 = await ethers.getContractAt(
        "MyTokenV1",
        proxyAddress
    );

    // 2. Check balances before upgrade
    const ownerBalanceBefore = await tokenV1.balanceOf(owner.address);
    const recipientBalanceBefore = await tokenV1.balanceOf(recipientAddress);

    console.log(
        "Owner balance before:",
        formatUnits(ownerBalanceBefore, 18)
    );

    console.log(
        "Recipient balance before:",
        formatUnits(recipientBalanceBefore, 18)
    );


}

main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});