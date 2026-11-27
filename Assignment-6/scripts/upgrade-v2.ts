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

    // 3. Deploy V2 implementation
    const V2 = await ethers.getContractFactory("MyTokenV2");
    const v2 = await V2.deploy();

    await v2.waitForDeployment();

    const v2Address = await v2.getAddress();

    console.log("V2 implementation:", v2Address);

    // 4. Upgrade Proxy to V2
    const upgradeTx = await tokenV1.upgradeToAndCall(
        v2Address,
        "0x"
    );

    await upgradeTx.wait();

    console.log("Upgrade transaction:", upgradeTx.hash);

    // 5. Connect to the same Proxy using V2 ABI
    const tokenV2 = await ethers.getContractAt(
        "MyTokenV2",
        proxyAddress
    );

    // 6. Check version
    const version = await tokenV2.version();

    console.log("Contract version:", version);

    // 7. Check balances after upgrade
    const ownerBalanceAfter = await tokenV2.balanceOf(owner.address);
    const recipientBalanceAfter = await tokenV2.balanceOf(recipientAddress);

    console.log(
        "Owner balance after:",
        formatUnits(ownerBalanceAfter, 18)
    );

    console.log(
        "Recipient balance after:",
        formatUnits(recipientBalanceAfter, 18)
    );

    console.log("Proxy address after upgrade:", await tokenV2.getAddress());
}

main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});