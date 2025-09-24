import {
  serializeTransaction,
  recoverAddress,
  getContractAddress,
  keccak256,
  recoverTransactionAddress,
} from "viem";

async function generateDeterministicDeployment(params: {
  chainId: number;
  initCode: `0x${string}`;
  gasLimit: bigint;
  gasPrice: bigint;
}) {
  const { chainId, initCode, gasLimit, gasPrice } = params;
  // Create the transaction object (EIP-155 compliant)
  const transaction = {
    nonce: 0,
    gasPrice,
    gas: gasLimit,
    to: null,
    value: 0n,
    data: initCode,
    chainId,
  };

  // Use a well-known signature that recovers to a predictable address
  // This is similar to Nick's deterministic deployment method
  const r =
    "0x1820182018201820182018201820182018201820182018201820182018201820";
  const s =
    "0x1820182018201820182018201820182018201820182018201820182018201820";

  // Calculate the EIP-155 v value
  const eip155V = BigInt(chainId * 2 + 35); // EIP-155 formula: v = chainId * 2 + 35

  const signatureForSerialization = {
    r,
    s,
    v: eip155V,
  } as const;

  // Serialize the transaction with signature
  const serializedTx = serializeTransaction(
    transaction,
    signatureForSerialization
  );

  // Recover the sender address from the signed transaction
  // This will give us the address that the network will recognize as the sender
  const fromAddress = await recoverTransactionAddress({
    serializedTransaction: serializedTx,
  });

  // Calculate the contract address
  const contractAddress = getContractAddress({
    from: fromAddress,
    nonce: 0n,
  });

  return {
    rawTx: serializedTx, // This is the signed transaction ready for broadcasting
    contractAddress: contractAddress,
    fromAddress: fromAddress,
    transactionHash: keccak256(serializedTx), // Hash of the signed transaction
    funding: gasLimit * gasPrice,
  };
}

export { generateDeterministicDeployment };
