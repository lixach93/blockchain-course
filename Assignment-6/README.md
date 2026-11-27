# Assignment 6 — Upgradeable ERC20 Token

## 1. Project Overview

This project demonstrates an upgradeable ERC20 token using the UUPS (Universal Upgradeable Proxy Standard) pattern.

The token is deployed behind an ERC1967 proxy. The proxy delegates function calls to the current implementation, allowing the smart contract logic to be upgraded without changing the proxy address or losing stored token balances.

The project demonstrates:
- Deployment of an ERC20 V1 implementation.
- Deployment and initialization of an ERC1967 proxy.
- Token minting and transfers.
- Deployment of an updated V2 implementation.
- Upgrading the proxy from V1 to V2.
- Verification that token balances remain unchanged after the upgrade.
- Calling the new `version()` function through the proxy.

## 2. Architecture

The project consists of three main smart contracts:

### MyTokenV1.sol

The initial ERC20 implementation.

Features:
- ERC20 token functionality.
- Initializer function instead of a constructor for token initialization.
- Initial token supply minted to the owner.
- Owner-only token minting.
- UUPS upgrade authorization restricted to the owner.

### MyTokenProxy.sol

An ERC1967 proxy based on OpenZeppelin's `ERC1967Proxy`.

The proxy delegates calls to the implementation contract. It stores the token state, including balances, while the implementation contains the contract logic.

### MyTokenV2.sol

The second implementation extending `MyTokenV1`.

It introduces a new function:

```solidity
function version() external pure returns (string memory) {
    return "V2";
}
```

The existing storage layout is preserved because V2 extends V1 without introducing new state variables.

### Upgrade mechanism

The project uses the UUPS upgrade pattern.

The upgrade is performed by calling `upgradeToAndCall()` through the proxy. The implementation address changes, while the proxy address and existing token storage remain unchanged.

## 3. Technologies

- Solidity 0.8.34
- Hardhat 3
- Ethers.js 6
- OpenZeppelin Contracts Upgradeable 5.6.1
- OpenZeppelin Hardhat Upgrades
- Sepolia Testnet

## 4. Token Configuration

| Property | Value |
|---|---|
| Token Name | MyToken |
| Token Symbol | MTK |
| Decimals | 18 |
| Initial Supply | 1,000,000 MTK |
| Network | Sepolia Testnet |
| Upgrade Pattern | UUPS |
| Proxy Standard | ERC1967 |

## 5. Deployed Contract Addresses

The following contracts were deployed on the Sepolia test network.

| Contract | Address |
|---|---|
| V1 Implementation | `0x521Dc0825227B5F83Cf4C7F52668369F3d6903Ac` |
| ERC1967 Proxy | `0x2e25B778e34f9daB9610f050C55417C27fA79389` |
| V2 Implementation | `0x0580537970393337CF00C886eDCC71abA1761AaE` |

The proxy is the main token contract address. All token interactions, including minting, transfers, and calls to V2 functions, are performed through this address.

The proxy address remains the same after the upgrade.

## 6. Deployment and Interaction

### 6.1. Deploy V1 and Proxy

Run the deployment script:

```bash
npx hardhat run scripts/deploy-v1.ts --network sepolia
```

The script performs the following operations:

1. Deploys the V1 implementation.
2. Encodes the `initialize()` function call.
3. Deploys the ERC1967 proxy pointing to V1.
4. Initializes the token through the proxy.
5. Mints the initial supply of 1,000,000 MTK to the deployer.
6. Prints the deployed addresses and initial balance.

### 6.2. Mint and Transfer Tokens

Run the interaction script:

```bash
npx hardhat run scripts/interact-v1.ts --network sepolia
```

The script performs the following operations:

1. Connects to the token through the proxy address.
2. Mints 1,000 MTK to the recipient account.
3. Transfers 250 MTK from the owner to the recipient.
4. Reads and prints the resulting token balances.

### 6.3. Upgrade to V2

Run the upgrade script:

```bash
npx hardhat run scripts/upgrade-v2.ts --network sepolia
```

The script performs the following operations:

1. Reads and prints token balances before the upgrade.
2. Deploys the V2 implementation.
3. Calls `upgradeToAndCall()` through the proxy.
4. Waits for the upgrade transaction to be confirmed.
5. Connects to the proxy using the V2 ABI.
6. Calls the new `version()` function.
7. Reads and prints token balances after the upgrade.
8. Prints the proxy address.

The upgrade does not require deploying a new proxy or transferring tokens to another address.

**Note:** Running the deployment or upgrade scripts again will create new deployments or perform another upgrade. The addresses documented in this README correspond to the final deployment used for the assignment.

## 7. Transaction Results

All transactions below were executed on the Sepolia test network.

### 7.1. Mint Tokens

1,000 MTK were minted to the recipient account.

[View Mint Transaction on Etherscan](https://sepolia.etherscan.io/tx/0x027d11261aa999d5c656ff6e97a7589d16b7739adb5c368f40415b84ec291059)

### 7.2. Transfer Tokens

250 MTK were transferred from the owner to the recipient.

[View Transfer Transaction on Etherscan](https://sepolia.etherscan.io/tx/0x0e11d2b675c826ddacf5648c8ff83f3771f2a38dd67f02ff3335470b817fedaf)

### 7.3. Upgrade to V2

The proxy was successfully upgraded to the V2 implementation.

[View Upgrade Transaction on Etherscan](https://sepolia.etherscan.io/tx/0x1bdf95a5a27fdf7b4230aaabe927243ce4a577f705e2a11782c316ed1be1c3ad)

## 8. Balance Verification

The following balances were recorded before and after upgrading the proxy.

| Account | Before Upgrade | After Upgrade |
|---|---:|---:|
| Owner | 999,750 MTK | 999,750 MTK |
| Recipient | 1,250 MTK | 1,250 MTK |

The balances remained unchanged after the upgrade.

This confirms that the proxy continued using the same storage after switching to the V2 implementation.

## 9. V2 Function Verification

After the upgrade, the V2 ABI was used to interact with the proxy.

The following function was called:

```solidity
version()
```

Returned value:

```text
V2
```

The successful call confirms that the proxy delegates function calls to the new V2 implementation.

## 10. Explorer Links

- [V1 Implementation Contract](https://sepolia.etherscan.io/address/0x521Dc0825227B5F83Cf4C7F52668369F3d6903Ac)
- [ERC1967 Proxy Contract](https://sepolia.etherscan.io/address/0x2e25B778e34f9daB9610f050C55417C27fA79389)
- [V2 Implementation Contract](https://sepolia.etherscan.io/address/0x0580537970393337CF00C886eDCC71abA1761AaE)

## 11. Conclusion

The assignment demonstrates a successful upgrade of an ERC20 token from V1 to V2 using the UUPS proxy pattern.

The V1 implementation was deployed and initialized through an ERC1967 proxy. Token minting and transfers were successfully performed.

The proxy was then upgraded to the V2 implementation. The proxy address remained unchanged, existing token balances were preserved, and the new `version()` function returned `"V2"`.

The project demonstrates how smart contract logic can be upgraded while preserving the contract's address and stored data.