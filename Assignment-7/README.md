# Multi-Signature Wallet

## Project Overview

This project implements a Multi-Signature (MultiSig) Wallet using Solidity and Hardhat 3.

A MultiSig Wallet is a smart contract that requires approval from multiple authorized owners before executing a transaction.

The project implements a 2-of-3 authorization model: three owners are registered, and at least two of them must confirm a transaction before it can be executed.

## Technologies

- Solidity 0.8.39
- Hardhat 3
- TypeScript
- Ethers.js v6
- Mocha and Chai
- Ethereum Sepolia Testnet

## Wallet Configuration

| Parameter | Value |
|---|---|
| Number of owners | 3 |
| Required confirmations | 2 |
| Supported transfers | Ether (ETH) |
| Network | Sepolia |

## Smart Contract

Contract: `MultiSigWallet.sol`

The contract provides the following functionality:

- Register wallet owners during deployment.
- Submit ETH transfer requests.
- Confirm pending transactions.
- Revoke confirmations before execution.
- Execute transactions after reaching the required confirmation threshold.
- Emit events for important wallet operations.

## Transaction Lifecycle

1. An owner submits a transaction specifying the recipient and ETH amount.
2. Owners review and confirm the transaction.
3. The contract tracks the number of confirmations.
4. Once two confirmations are collected, an owner can execute the transaction.
5. The recipient receives ETH and the transaction is marked as executed.

## Security Features

- Only registered owners can submit, confirm, revoke, or execute transactions.
- Duplicate confirmations are rejected.
- Confirmations cannot be revoked after execution.
- Transactions cannot be executed more than once.
- Execution is blocked until the required number of confirmations is reached.
- Invalid recipients and non-existing transactions are rejected.
- Custom Solidity errors are used for error handling.
- The executed state is updated before the external ETH transfer.

## Installation

Install project dependencies:

```bash
npm install
```

Compile the contract:

```bash
npx hardhat compile
```

## Running Tests

Run the automated test suite:

```bash
npx hardhat test
```

The test suite covers deployment, ownership, transaction submission, confirmations, revocation, execution, access control, edge cases, and emitted events.

**Test result: 15 passing.**

## Deployment

Configure the following environment variables:

- `SEPOLIA_RPC_URL`
- `SEPOLIA_PRIVATE_KEY`

Also configure the three public owner addresses:

- `OWNER_1`
- `OWNER_2`
- `OWNER_3`

Deploy to Sepolia:

```bash
npx hardhat run scripts/deploy.ts --network sepolia
```

## Sepolia Deployment Information

- Contract address: `0x6De7a2dD1279c8B26eBBaA935B2e2837043FFF40`
- Network: Sepolia
- Required confirmations: 2
- Owners: 3

[View contract on Sepolia Etherscan](https://sepolia.etherscan.io/address/0x6De7a2dD1279c8B26eBBaA935B2e2837043FFF40)

## Demonstration

The deployed contract was tested on Sepolia with the following operations:

1. Deposited 0.01 ETH into the wallet.
2. Submitted a request to transfer 0.001 ETH.
3. Confirmed the request with the first owner.
4. Confirmed the request with the second owner.
5. Executed the transaction successfully.

Final wallet balance: 0.009 ETH.

The recipient received 0.001 ETH.

## Project Structure

```text
Assignment-7/
├── contracts/
│   └── MultiSigWallet.sol
├── test/
│   └── MultiSigWallet.ts
├── scripts/
│   ├── deploy.ts
│   └── interact.ts
├── docs/
│   └── BusinessDocumentation.md
├── hardhat.config.ts
├── package.json
└── README.md
```

## Limitations

- Owners are fixed during deployment.
- Dynamic owner management is not implemented.
- The current implementation supports native ETH transfers only.
- The contract does not implement ERC-20 token transfers.
- The contract is not upgradeable.

## Conclusion

The project demonstrates how multi-signature authorization can improve the security of shared blockchain funds by requiring approval from multiple owners before executing payments.