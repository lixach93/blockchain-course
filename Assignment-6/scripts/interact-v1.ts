import { network } from "hardhat";
import { parseUnits, formatUnits } from "ethers";

const { ethers } = await network.connect();

async function main() {
    const [owner] = await ethers.getSigners();

    const proxyAddress = "0x2e25B778e34f9daB9610f050C55417C27fA79389";
    const recipientAddress = "0x1Cf017a22d7f4C547774fcEa32D37bd544FaaC8F";

    const token = await ethers.getContractAt(
        "MyTokenV1",
        proxyAddress
    );

    console.log("Owner:", owner.address);
    console.log("Recipient:", recipientAddress);

    // Mint 1000 tokens to recipient
    const mintTx = await token.mint(
        recipientAddress,
        parseUnits("1000", 18)
    );

    await mintTx.wait();

    console.log("Mint transaction:", mintTx.hash);

    // Transfer 250 tokens from owner to recipient
    const transferTx = await token.transfer(
        recipientAddress,
        parseUnits("250", 18)
    );

    await transferTx.wait();

    console.log("Transfer transaction:", transferTx.hash);

    const ownerBalance = await token.balanceOf(owner.address);
    const recipientBalance = await token.balanceOf(recipientAddress);

    console.log("Owner balance:", formatUnits(ownerBalance, 18));
    console.log("Recipient balance:", formatUnits(recipientBalance, 18));
}

main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});