
// SPDX-License-Identifier: MIT
pragma solidity 0.8.39;

contract MultiSigWallet {
    address[] public owners;
    mapping(address => bool) public isOwner;

    uint256 public immutable requiredConfirmations;

    struct Transaction {
        address to;
        uint256 value;
        bool executed;
        uint256 confirmations;
    }

    Transaction[] public transactions;

    mapping(uint256 => mapping(address => bool)) public isConfirmed;

    event Deposit(address indexed sender, uint256 amount);
    event TransactionSubmitted(
        uint256 indexed transactionId,
        address indexed submitter,
        address indexed to,
        uint256 value
    );
    event TransactionConfirmed(
        uint256 indexed transactionId,
        address indexed owner
    );
    event ConfirmationRevoked(
        uint256 indexed transactionId,
        address indexed owner
    );
    event TransactionExecuted(uint256 indexed transactionId);

    error NotOwner();
    error InvalidOwners();
    error InvalidConfirmationThreshold();
    error InvalidAddress();
    error TransactionDoesNotExist();
    error AlreadyConfirmed();
    error NotConfirmed();
    error AlreadyExecuted();
    error InsufficientConfirmations();
    error TransferFailed();

    modifier onlyOwner() {
        if (!isOwner[msg.sender]) revert NotOwner();
        _;
    }

    constructor(address[] memory _owners, uint256 _requiredConfirmations) {
        if (_owners.length < 2) revert InvalidOwners();

        if (
            _requiredConfirmations == 0 ||
            _requiredConfirmations > _owners.length
        ) {
            revert InvalidConfirmationThreshold();
        }

        for (uint256 i = 0; i < _owners.length; i++) {
            address owner = _owners[i];

            if (owner == address(0) || isOwner[owner]) {
                revert InvalidOwners();
            }

            isOwner[owner] = true;
            owners.push(owner);
        }

        requiredConfirmations = _requiredConfirmations;
    }

    receive() external payable {
        emit Deposit(msg.sender, msg.value);
    }

    function submitTransaction(
        address _to,
        uint256 _value
    ) external onlyOwner {
        if (_to == address(0)) revert InvalidAddress();

        uint256 transactionId = transactions.length;

        transactions.push(
            Transaction({
                to: _to,
                value: _value,
                executed: false,
                confirmations: 0
            })
        );

        emit TransactionSubmitted(
            transactionId,
            msg.sender,
            _to,
            _value
        );
    }

    function confirmTransaction(uint256 _transactionId) external onlyOwner {
        if (_transactionId >= transactions.length) {
            revert TransactionDoesNotExist();
        }

        Transaction storage transaction = transactions[_transactionId];

        if (transaction.executed) revert AlreadyExecuted();
        if (isConfirmed[_transactionId][msg.sender]) revert AlreadyConfirmed();

        isConfirmed[_transactionId][msg.sender] = true;
        transaction.confirmations++;

        emit TransactionConfirmed(_transactionId, msg.sender);
    }

    function revokeConfirmation(uint256 _transactionId) external onlyOwner {
        if (_transactionId >= transactions.length) {
            revert TransactionDoesNotExist();
        }

        Transaction storage transaction = transactions[_transactionId];

        if (transaction.executed) revert AlreadyExecuted();
        if (!isConfirmed[_transactionId][msg.sender]) revert NotConfirmed();

        isConfirmed[_transactionId][msg.sender] = false;
        transaction.confirmations--;

        emit ConfirmationRevoked(_transactionId, msg.sender);
    }

    function executeTransaction(uint256 _transactionId) external onlyOwner {
        if (_transactionId >= transactions.length) {
            revert TransactionDoesNotExist();
        }

        Transaction storage transaction = transactions[_transactionId];

        if (transaction.executed) revert AlreadyExecuted();
        if (transaction.confirmations < requiredConfirmations) {
            revert InsufficientConfirmations();
        }

        transaction.executed = true;

        (bool success, ) = payable(transaction.to).call{
            value: transaction.value
        }("");

        if (!success) revert TransferFailed();

        emit TransactionExecuted(_transactionId);
    }

    function getOwners() external view returns (address[] memory) {
        return owners;
    }

    function getTransactionCount() external view returns (uint256) {
        return transactions.length;
    }

    function getTransaction(
        uint256 _transactionId
    ) external view returns (Transaction memory) {
        if (_transactionId >= transactions.length) {
            revert TransactionDoesNotExist();
        }

        return transactions[_transactionId];
    }
}
