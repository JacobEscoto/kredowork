"use client";

import { getWallets } from "@wallet-standard/app";
import {
  address,
  appendTransactionMessageInstructions,
  compileTransaction,
  createSolanaRpc,
  createTransactionMessage,
  getBase58Decoder,
  getTransactionEncoder,
  pipe,
  setTransactionMessageFeePayer,
  setTransactionMessageLifetimeUsingBlockhash,
  type Address,
  type Instruction,
} from "@solana/kit";

export type WalletAccountPair = {
  wallet: ReturnType<ReturnType<typeof getWallets>["get"]>[number];
  account: { address: string };
};

const RPC_URL =
  process.env.NEXT_PUBLIC_SOLANA_RPC_URL ?? "https://api.devnet.solana.com";

export const devnetRpc = createSolanaRpc(RPC_URL);

export async function connectBrowserWallet(): Promise<WalletAccountPair> {
  const registry = getWallets();
  const available = registry.get();
  if (!available.length) {
    throw new Error(
      "No compatible Solana wallet detected. Install Phantom, Solflare, or Backpack.",
    );
  }

  const wallet = available[0];
  const connectFeature = wallet.features["standard:connect"] as unknown as {
    connect: () => Promise<{ accounts: { address: string }[] }>;
  };

  const result = await connectFeature.connect();
  const account = result.accounts[0];
  if (!account) {
    throw new Error("No wallet account was selected.");
  }

  return { wallet, account };
}

export async function signAndSendDevnetInstruction(
  pair: WalletAccountPair,
  instruction: Instruction,
): Promise<string> {
  const payer = address(pair.account.address);
  const { value: latestBlockhash } = await devnetRpc
    .getLatestBlockhash({ commitment: "confirmed" })
    .send();

  const message = pipe(
    createTransactionMessage({ version: 0 }),
    (tx) => setTransactionMessageFeePayer(payer, tx),
    (tx) => setTransactionMessageLifetimeUsingBlockhash(latestBlockhash, tx),
    (tx) => appendTransactionMessageInstructions([instruction], tx),
  );

  const compiled = compileTransaction(message);
  const wireBytes = new Uint8Array(getTransactionEncoder().encode(compiled));

  const signTransaction = pair.wallet.features[
    "solana:signTransaction"
  ] as unknown as
    | {
        signTransaction: (input: {
          account: { address: string };
          transaction: Uint8Array;
          chain?: string;
        }) => Promise<{ signedTransaction: Uint8Array }[]>;
      }
    | undefined;

  if (signTransaction) {
    const signed = await signTransaction.signTransaction({
      account: pair.account,
      transaction: wireBytes,
      chain: "solana:devnet",
    });
    const signedBytes = signed[0]?.signedTransaction;
    if (!signedBytes)
      throw new Error("Wallet did not return a signed transaction.");

    let binary = "";
    for (const byte of signedBytes) binary += String.fromCharCode(byte);
    const base64Tx = btoa(binary);

    const sig = await devnetRpc
      .sendTransaction(
        base64Tx as Parameters<typeof devnetRpc.sendTransaction>[0],
        {
          encoding: "base64",
          preflightCommitment: "confirmed",
        },
      )
      .send();

    return String(sig);
  }

  const signAndSend = pair.wallet.features[
    "solana:signAndSendTransaction"
  ] as unknown as
    | {
        signAndSendTransaction: (input: {
          account: { address: string };
          transaction: Uint8Array;
          chain?: string;
        }) => Promise<{ signature: Uint8Array }[]>;
      }
    | undefined;

  if (!signAndSend) {
    throw new Error(
      "Connected wallet does not support signing Solana transactions.",
    );
  }

  const sent = await signAndSend.signAndSendTransaction({
    account: pair.account,
    transaction: wireBytes,
    chain: "solana:devnet",
  });
  const sigBytes = sent[0]?.signature;
  if (!sigBytes)
    throw new Error("Wallet did not return a transaction signature.");

  return getBase58Decoder().decode(sigBytes);
}

export function toPayerAddress(pair: WalletAccountPair): Address {
  return address(pair.account.address);
}
