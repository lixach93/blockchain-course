
import "dotenv/config";
import { network } from "hardhat";
import { parseEther, formatEther } from "ethers";

const { ethers } = await network.connect();

const MULTISIG_ADDRESS =
  "0x6De7a2dD1279c8B26eBBaA935B2e2837043FFF40";

async function main() {
  const [owner1] = await ethers.getSigners();

  const owner2PrivateKey = process.env.OWNER_2_PRIVATE_KEY!;
  const owner2Address = process.env.OWNER_2!;
  const owner3Address = process.env.OWNER_3!;

  if (!owner2PrivateKey || !owner2Address || !owner3Address) {
    throw new Error("Missing owner configuration in .env");
  }

  const owner2 = new ethers.Wallet(
    owner2PrivateKey,
    ethers.provider
  );

  if (owner1.address.toLowerCase() !== process.env.OWNER_1!.toLowerCase()) {
    throw new Error("Deployer does not match OWNER_1");
  }

  if (owner2.address.toLowerCase() !== owner2Address.toLowerCase()) {
    throw new Error("OWNER_2_PRIVATE_KEY does not match OWNER_2");
  }

  console.log("Owner 1:", owner1.address);
  console.log("Owner 2:", owner2.address);
  console.log("Owner 3:", owner3Address);

  const factory = await ethers.getContractFactory(
    "MultiSigWallet",
    owner1
  );

  const wallet = factory.attach(MULTISIG_ADDRESS);


  // 2. Fund MultiSig Wallet
  console.log("\n2. Depositing 0.01 ETH into MultiSig Wallet...");

  const depositTx = await owner1.sendTransaction({
    to: MULTISIG_ADDRESS,
    value: parseEther("0.01"),
  });

  await depositTx.wait();
  console.log("Deposit transaction:", depositTx.hash);

  // 3. Submit payment request
  console.log("\n3. Submitting payment request...");

  const submitTx = await wallet.submitTransaction(
    owner3Address,
    parseEther("0.001")
  );

  await submitTx.wait();
  console.log("Submitted transaction:", submitTx.hash);

  const transactionId = await wallet.getTransactionCount() - 1n;

  console.log("Transaction ID:", transactionId.toString());

  // 4. Owner 1 confirms
  console.log("\n4. Owner 1 confirms...");

  const confirm1Tx = await wallet.confirmTransaction(transactionId);
  await confirm1Tx.wait();

  console.log("Owner 1 confirmation:", confirm1Tx.hash);

  // 5. Owner 2 confirms
  console.log("\n5. Owner 2 confirms...");

  const walletAsOwner2 = wallet.connect(owner2);
  const confirm2Tx = await walletAsOwner2.confirmTransaction(transactionId);

  await confirm2Tx.wait();

  console.log("Owner 2 confirmation:", confirm2Tx.hash);

  // 6. Owner 1 executes payment
  console.log("\n6. Executing payment...");

  const executeTx = await wallet.executeTransaction(transactionId);
  await executeTx.wait();

  console.log("Execution transaction:", executeTx.hash);

  // 7. Verify final state
  const transaction = await wallet.getTransaction(transactionId);
  const walletBalance = await ethers.provider.getBalance(MULTISIG_ADDRESS);

  console.log("\n--- FINAL RESULT ---");
  console.log("Executed:", transaction.executed);
  console.log("Confirmations:", transaction.confirmations.toString());
  console.log("Recipient:", transaction.to);
  console.log("Amount:", formatEther(transaction.value), "ETH");
  console.log("Remaining wallet balance:", formatEther(walletBalance), "ETH");

  console.log("\nMultiSig payment completed successfully!");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
