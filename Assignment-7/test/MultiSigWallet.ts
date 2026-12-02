
import { expect } from "chai";
import { network } from "hardhat";
import { parseEther } from "ethers";

const { ethers } = await network.connect();

describe("MultiSigWallet", function () {
  async function deployWallet() {
    const [owner1, owner2, owner3, recipient, outsider] =
      await ethers.getSigners();

    const walletFactory = await ethers.getContractFactory("MultiSigWallet");

    const wallet = await walletFactory.deploy(
      [owner1.address, owner2.address, owner3.address],
      2
    );

    await wallet.waitForDeployment();

    return { wallet, owner1, owner2, owner3, recipient, outsider };
  }

  it("Should deploy with 3 owners and require 2 confirmations", async function () {
    const { wallet, owner1, owner2, owner3 } = await deployWallet();

    expect(await wallet.requiredConfirmations()).to.equal(2);
    expect(await wallet.getOwners()).to.deep.equal([
      owner1.address,
      owner2.address,
      owner3.address,
    ]);
  });

  it("Should allow an owner to submit a transaction", async function () {
    const { wallet, owner1, recipient } = await deployWallet();

    await wallet.connect(owner1).submitTransaction(
      recipient.address,
      parseEther("0.5")
    );

    expect(await wallet.getTransactionCount()).to.equal(1n);

    const tx = await wallet.getTransaction(0);
    expect(tx.to).to.equal(recipient.address);
    expect(tx.value).to.equal(parseEther("0.5"));
    expect(tx.executed).to.equal(false);
    expect(tx.confirmations).to.equal(0n);
  });

  it("Should execute transaction after 2 confirmations", async function () {
    const { wallet, owner1, owner2, owner3, recipient } =
      await deployWallet();

    // Fund the multisig wallet with 1 ETH
    await owner1.sendTransaction({
      to: await wallet.getAddress(),
      value: parseEther("1"),
    });

    // Submit a payment request
    await wallet.connect(owner1).submitTransaction(
      recipient.address,
      parseEther("0.5")
    );

    // First confirmation
    await wallet.connect(owner1).confirmTransaction(0);

    // Second confirmation
    await wallet.connect(owner2).confirmTransaction(0);

    const balanceBefore = await ethers.provider.getBalance(recipient.address);

    // Execute payment
    await wallet.connect(owner3).executeTransaction(0);

    const balanceAfter = await ethers.provider.getBalance(recipient.address);

    expect(balanceAfter - balanceBefore).to.equal(parseEther("0.5"));

    const tx = await wallet.getTransaction(0);
    expect(tx.executed).to.equal(true);
    expect(tx.confirmations).to.equal(2n);
  });

  it("Should not execute transaction with only 1 confirmation", async function () {
    const { wallet, owner1, recipient } = await deployWallet();

    await owner1.sendTransaction({
      to: await wallet.getAddress(),
      value: parseEther("1"),
    });

    await wallet.connect(owner1).submitTransaction(
      recipient.address,
      parseEther("0.5")
    );

    await wallet.connect(owner1).confirmTransaction(0);

    await expect(
      wallet.connect(owner1).executeTransaction(0)
    ).to.be.revertedWithCustomError(wallet, "InsufficientConfirmations");
  });

  it("Should allow an owner to revoke confirmation", async function () {
    const { wallet, owner1, owner2, recipient } = await deployWallet();

    await wallet.connect(owner1).submitTransaction(
      recipient.address,
      parseEther("0.5")
    );

    await wallet.connect(owner1).confirmTransaction(0);
    await wallet.connect(owner2).confirmTransaction(0);

    await wallet.connect(owner1).revokeConfirmation(0);

    const tx = await wallet.getTransaction(0);

    expect(tx.confirmations).to.equal(1n);
    expect(await wallet.isConfirmed(0, owner1.address)).to.equal(false);
    expect(await wallet.isConfirmed(0, owner2.address)).to.equal(true);
  });

  it("Should reject transactions from non-owners", async function () {
    const { wallet, outsider, recipient } = await deployWallet();

    await expect(
      wallet.connect(outsider).submitTransaction(
        recipient.address,
        parseEther("0.5")
      )
    ).to.be.revertedWithCustomError(wallet, "NotOwner");
  });

  it("Should prevent duplicate confirmations", async function () {
    const { wallet, owner1, recipient } = await deployWallet();

    await wallet.connect(owner1).submitTransaction(
      recipient.address,
      parseEther("0.5")
    );

    await wallet.connect(owner1).confirmTransaction(0);

    await expect(
      wallet.connect(owner1).confirmTransaction(0)
    ).to.be.revertedWithCustomError(wallet, "AlreadyConfirmed");
  });

it("Should reject confirmation for a non-existing transaction", async function () {
  const { wallet, owner1 } = await deployWallet();

  await expect(
    wallet.connect(owner1).confirmTransaction(0)
  ).to.be.revertedWithCustomError(wallet, "TransactionDoesNotExist");
});

it("Should prevent executing the same transaction twice", async function () {
  const { wallet, owner1, owner2, recipient } = await deployWallet();

  await owner1.sendTransaction({
    to: await wallet.getAddress(),
    value: parseEther("1"),
  });

  await wallet.connect(owner1).submitTransaction(
    recipient.address,
    parseEther("0.5")
  );

  await wallet.connect(owner1).confirmTransaction(0);
  await wallet.connect(owner2).confirmTransaction(0);
  await wallet.connect(owner1).executeTransaction(0);

  await expect(
    wallet.connect(owner1).executeTransaction(0)
  ).to.be.revertedWithCustomError(wallet, "AlreadyExecuted");
});

it("Should reject revoking a confirmation that was not given", async function () {
  const { wallet, owner1, owner2, recipient } = await deployWallet();

  await wallet.connect(owner1).submitTransaction(
    recipient.address,
    parseEther("0.5")
  );

  await expect(
    wallet.connect(owner2).revokeConfirmation(0)
  ).to.be.revertedWithCustomError(wallet, "NotConfirmed");
});

it("Should reject execution when wallet has insufficient balance", async function () {
  const { wallet, owner1, owner2, recipient } = await deployWallet();

  await wallet.connect(owner1).submitTransaction(
    recipient.address,
    parseEther("10")
  );

  await wallet.connect(owner1).confirmTransaction(0);
  await wallet.connect(owner2).confirmTransaction(0);

  await expect(
    wallet.connect(owner1).executeTransaction(0)
  ).to.be.revertedWithCustomError(wallet, "TransferFailed");
});


  it("Should emit TransactionSubmitted event", async function () {
    const { wallet, owner1, recipient } = await deployWallet();

    await expect(
      wallet.connect(owner1).submitTransaction(
        recipient.address,
        parseEther("0.5")
      )
    )
      .to.emit(wallet, "TransactionSubmitted")
      .withArgs(
        0n,
        owner1.address,
        recipient.address,
        parseEther("0.5")
      );
  });

  it("Should emit TransactionConfirmed event", async function () {
    const { wallet, owner1, recipient } = await deployWallet();

    await wallet.connect(owner1).submitTransaction(
      recipient.address,
      parseEther("0.5")
    );

    await expect(
      wallet.connect(owner1).confirmTransaction(0)
    )
      .to.emit(wallet, "TransactionConfirmed")
      .withArgs(0n, owner1.address);
  });

  it("Should emit ConfirmationRevoked event", async function () {
    const { wallet, owner1, recipient } = await deployWallet();

    await wallet.connect(owner1).submitTransaction(
      recipient.address,
      parseEther("0.5")
    );

    await wallet.connect(owner1).confirmTransaction(0);

    await expect(
      wallet.connect(owner1).revokeConfirmation(0)
    )
      .to.emit(wallet, "ConfirmationRevoked")
      .withArgs(0n, owner1.address);
  });

  it("Should emit TransactionExecuted event", async function () {
    const { wallet, owner1, owner2, recipient } = await deployWallet();

    await owner1.sendTransaction({
      to: await wallet.getAddress(),
      value: parseEther("1"),
    });

    await wallet.connect(owner1).submitTransaction(
      recipient.address,
      parseEther("0.5")
    );

    await wallet.connect(owner1).confirmTransaction(0);
    await wallet.connect(owner2).confirmTransaction(0);

    await expect(
      wallet.connect(owner1).executeTransaction(0)
    )
      .to.emit(wallet, "TransactionExecuted")
      .withArgs(0n);
  });

});
