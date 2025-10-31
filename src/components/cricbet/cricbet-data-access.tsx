'use client'

import { useConnection, useWallet } from '@solana/wallet-adapter-react'
import { getAssociatedTokenAddressSync, ASSOCIATED_TOKEN_PROGRAM_ID, TOKEN_PROGRAM_ID } from '@solana/spl-token'
import { Cluster, PublicKey, SystemProgram } from '@solana/web3.js'
import { useMutation, useQuery } from '@tanstack/react-query'
import { useMemo } from 'react'
import toast from 'react-hot-toast'
import { useCluster } from '../cluster/cluster-data-access'
import { useAnchorProvider } from '../solana/solana-provider'
import { AnchorProvider, AnchorWallet, Wallet } from "@coral-xyz/anchor";
import { BN } from 'bn.js'

// PPM Program ID - replace with your actual program ID
const PPM_PROGRAM_ID = new PublicKey("7CQdbaT3xsK3wyMKEwMqkXXqk8P5J269MDF3BRbXBPQ6");

// PPM IDL - you can import this from a JSON file or define it here
const PPM_IDL = {
  "version": "0.1.0",
  "name": "ppm",
  "instructions": [
    {
      "name": "addLiquidity",
      "accounts": [
        { "name": "user", "isMut": true, "isSigner": true },
        { "name": "mintYes", "isMut": true },
        { "name": "mintNo", "isMut": true },
        { "name": "mintUsdc", "isMut": true },
        { "name": "vaultYes", "isMut": true },
        { "name": "vaultNo", "isMut": true },
        { "name": "vaultUsdc", "isMut": true },
        { "name": "market", "isMut": true },
        { "name": "tokenProgram", "isMut": false },
        { "name": "associatedTokenProgram", "isMut": false },
        { "name": "systemProgram", "isMut": false }
      ],
      "args": [
        { "name": "maxYes", "type": "u64" },
        { "name": "maxNo", "type": "u64" },
        { "name": "expiration", "type": "i64" }
      ]
    },
    {
      "name": "claim",
      "accounts": [
        { "name": "user", "isMut": true, "isSigner": true },
        { "name": "mintYes", "isMut": true },
        { "name": "mintNo", "isMut": true },
        { "name": "mintUsdc", "isMut": false },
        { "name": "vaultYes", "isMut": true },
        { "name": "vaultNo", "isMut": true },
        { "name": "vaultUsdc", "isMut": true },
        { "name": "userAtaYes", "isMut": true },
        { "name": "userAtaNo", "isMut": true },
        { "name": "userAtaUsdc", "isMut": true },
        { "name": "market", "isMut": true },
        { "name": "tokenProgram", "isMut": false },
        { "name": "associatedTokenProgram", "isMut": false },
        { "name": "systemProgram", "isMut": false }
      ],
      "args": [
        { "name": "isYes", "type": "bool" }
      ]
    },
    {
      "name": "initialize",
      "accounts": [
        { "name": "signer", "isMut": true, "isSigner": true },
        { "name": "mintYes", "isMut": true },
        { "name": "mintNo", "isMut": true },
        { "name": "mintUsdc", "isMut": false },
        { "name": "vaultYes", "isMut": true },
        { "name": "vaultNo", "isMut": true },
        { "name": "vaultUsdc", "isMut": true },
        { "name": "metadataYes", "isMut": true },
        { "name": "metadataNo", "isMut": true },
        { "name": "market", "isMut": true },
        { "name": "systemProgram", "isMut": false },
        { "name": "tokenProgram", "isMut": false },
        { "name": "tokenMetadataProgram", "isMut": false },
        { "name": "associatedTokenProgram", "isMut": false },
        { "name": "rent", "isMut": false }
      ],
      "args": [
        { "name": "seed", "type": "u64" },
        { "name": "name", "type": "string" },
        { "name": "tokenYesName", "type": "string" },
        { "name": "tokenYesSymbol", "type": "string" },
        { "name": "tokenNoName", "type": "string" },
        { "name": "tokenNoSymbol", "type": "string" },
        { "name": "tokenYesUri", "type": "string" },
        { "name": "tokenNoUri", "type": "string" },
        { "name": "fee", "type": "u16" },
        { "name": "endTime", "type": "i64" }
      ]
    },
    {
      "name": "lock",
      "accounts": [
        { "name": "signer", "isMut": true, "isSigner": true },
        { "name": "market", "isMut": true }
      ],
      "args": []
    },
    {
      "name": "settle",
      "accounts": [
        { "name": "admin", "isMut": true, "isSigner": true },
        { "name": "market", "isMut": true }
      ],
      "args": [
        { "name": "isResolved", "type": "bool" }
      ]
    },
    {
      "name": "swap",
      "accounts": [
        { "name": "user", "isMut": true, "isSigner": true },
        { "name": "mintYes", "isMut": true },
        { "name": "mintNo", "isMut": true },
        { "name": "mintUsdc", "isMut": false },
        { "name": "vaultYes", "isMut": true },
        { "name": "vaultNo", "isMut": true },
        { "name": "vaultUsdc", "isMut": true },
        { "name": "userAtaYes", "isMut": true },
        { "name": "userAtaNo", "isMut": true },
        { "name": "userAtaUsdc", "isMut": true },
        { "name": "market", "isMut": true },
        { "name": "tokenProgram", "isMut": false },
        { "name": "associatedTokenProgram", "isMut": false },
        { "name": "systemProgram", "isMut": false }
      ],
      "args": [
        { "name": "isUsdcToToken", "type": "bool" },
        { "name": "amount", "type": "u64" },
        { "name": "isYes", "type": "bool" },
        { "name": "minOut", "type": "u64" },
        { "name": "expiration", "type": "i64" }
      ]
    },
    {
      "name": "unlock",
      "accounts": [
        { "name": "signer", "isMut": true, "isSigner": true },
        { "name": "market", "isMut": true }
      ],
      "args": []
    }
  ],
  "accounts": [
    {
      "name": "Market",
      "type": {
        "kind": "struct",
        "fields": [
          { "name": "marketName", "type": "string" },
          { "name": "seed", "type": "u64" },
          { "name": "mintYes", "type": "publicKey" },
          { "name": "mintNo", "type": "publicKey" },
          { "name": "totalLiquidity", "type": "u64" },
          { "name": "fee", "type": "u16" },
          { "name": "locked", "type": "bool" },
          { "name": "endTime", "type": "i64" },
          { "name": "settled", "type": "bool" },
          { "name": "marketBump", "type": "u8" }
        ]
      }
    }
  ],
  "errors": [
    { "code": 6000, "name": "FeePercentErr", "msg": "fee percentage can only be between 0 and 100" },
    { "code": 6001, "name": "DefaultError", "msg": "DefaultError" },
    { "code": 6002, "name": "OfferExpired", "msg": "Offer expired" },
    { "code": 6003, "name": "PoolLocked", "msg": "This pool is locked" },
    { "code": 6004, "name": "SlippageExceeded", "msg": "Slippage exceeded" },
    { "code": 6005, "name": "Overflow", "msg": "Overflow detected" },
    { "code": 6006, "name": "Underflow", "msg": "Underflow detected" },
    { "code": 6007, "name": "InvalidToken", "msg": "Invalid Token" },
    { "code": 6008, "name": "NoLiquidityInPool", "msg": "No liquidity in pool" },
    { "code": 6009, "name": "BumpError", "msg": "Bump error." },
    { "code": 6010, "name": "CurveError", "msg": "Curve error." },
    { "code": 6011, "name": "InvalidFee", "msg": "Fee is greater than 100%" },
    { "code": 6012, "name": "InvalidAuthority", "msg": "Invalid update authority" },
    { "code": 6013, "name": "NoAuthoritySet", "msg": "No update authority set." },
    { "code": 6014, "name": "InvalidAmount", "msg": "Invalid amount" },
    { "code": 6015, "name": "InvalidPrecision", "msg": "Invalid precision" },
    { "code": 6016, "name": "InsufficientBalance", "msg": "Insufficient balance." },
    { "code": 6017, "name": "ZeroBalance", "msg": "Zero balance." },
    { "code": 6018, "name": "MarketAlreadySettled", "msg": "Market already settled" },
    { "code": 6019, "name": "MarketNotSettled", "msg": "Market not settled" },
    { "code": 6020, "name": "Unauthorized", "msg": "Not authorized to perform this" },
    { "code": 6021, "name": "MarketNotEnded", "msg": "Market is not expired" },
    { "code": 6022, "name": "MathOverflow", "msg": "Math overflow" },
    { "code": 6023, "name": "MathUnderflow", "msg": "Math underflow" },
    { "code": 6024, "name": "InvalidShares", "msg": "Invalid shares" },
    { "code": 6025, "name": "InvalidPrice", "msg": "Invalid price" },
    { "code": 6026, "name": "InvalidCost", "msg": "Invalid cost" }
  ]
};

export function usePpmProgram() {
  const { connection } = useConnection()
  const { cluster } = useCluster()
  const provider = useAnchorProvider()
  
  const network = cluster?.network || 'devnet'
  const programId = useMemo(() => PPM_PROGRAM_ID, [])
  const program = useMemo(() => new AnchorProvider(PPM_IDL as AnchorProvider, provider), [provider])

  return {
    program,
    programId,
  }
}

// Keep the old function name for backward compatibility
export const useppmProgram = usePpmProgram;

export function usePpmProgramAccount({ account }: { account: PublicKey }) {
  const { cluster } = useCluster()
  const { program } = usePpmProgram()

  const accountQuery = useQuery({
    queryKey: ['ppm', 'fetch', { cluster, account }],
    queryFn: () => program.account.market.fetch(account),
  })

  return {
    accountQuery,
  }
}

// Keep the old function name for backward compatibility
export const useppmProgramAccount = usePpmProgramAccount;

export function usePpmSwap() {
  const { program } = usePpmProgram()
  const { publicKey } = useWallet()

  const swapMutation = useMutation({
    mutationFn: async ({ 
      market, 
      mintYes, 
      mintNo, 
      mintUsdc,
      isUsdcToToken, 
      amount, 
      isYes, 
      minOut, 
      expiration = Math.floor(Date.now() / 1000) + 60
    }: { 
      market: PublicKey, 
      mintYes: PublicKey, 
      mintNo: PublicKey, 
      mintUsdc: PublicKey,
      isUsdcToToken: boolean, 
      amount: number, 
      isYes: boolean, 
      minOut: number, 
      expiration?: number 
    }) => {
      if (!publicKey) {
        throw new Error("Wallet not connected")
      }

      const vaultYes = getAssociatedTokenAddressSync(mintYes, market, true)
      const vaultNo = getAssociatedTokenAddressSync(mintNo, market, true)
      const vaultUsdc = getAssociatedTokenAddressSync(mintUsdc, market, true)
      
      const userAtaYes = getAssociatedTokenAddressSync(mintYes, publicKey, false)
      const userAtaNo = getAssociatedTokenAddressSync(mintNo, publicKey, false)
      const userAtaUsdc = getAssociatedTokenAddressSync(mintUsdc, publicKey, false)

      try {
        const tx = await program.methods
          .swap(
            isUsdcToToken,
            new BN(amount),
            isYes,
            new BN(minOut),
            new BN(expiration)
          )
          .accountsStrict({
            user: publicKey,
            mintYes: mintYes,
            mintNo: mintNo,
            mintUsdc: mintUsdc,
            vaultYes: vaultYes,
            vaultNo: vaultNo,
            vaultUsdc: vaultUsdc,
            userAtaYes: userAtaYes,
            userAtaNo: userAtaNo,
            userAtaUsdc: userAtaUsdc,
            market: market,
            tokenProgram: TOKEN_PROGRAM_ID,
            associatedTokenProgram: ASSOCIATED_TOKEN_PROGRAM_ID,
            systemProgram: SystemProgram.programId,
          })
          .rpc()

        toast.success("Transaction successful!");
        return tx
      } catch (error) {
        console.error('Error executing swap:', error)
        toast.error(`Swap failed: ${(error as Error).message}`)
        throw error
      }
    },
    onError: (error) => {
      toast.error(`Swap failed: ${error.message}`)
    }
  })

  return {
    swapMutation,
  }
}

// Keep the old function name for backward compatibility
export const useppmSwap = usePpmSwap;

// PPM-specific functions
export function usePpmInitialize() {
  const { program } = usePpmProgram()
  const { publicKey } = useWallet()

  const initializeMutation = useMutation({
    mutationFn: async ({
      seed,
      name,
      tokenYesName,
      tokenYesSymbol,
      tokenNoName,
      tokenNoSymbol,
      tokenYesUri,
      tokenNoUri,
      fee,
      endTime,
      mintUsdc
    }: {
      seed: number,
      name: string,
      tokenYesName: string,
      tokenYesSymbol: string,
      tokenNoName: string,
      tokenNoSymbol: string,
      tokenYesUri: string,
      tokenNoUri: string,
      fee: number,
      endTime: number,
      mintUsdc: PublicKey
    }) => {
      if (!publicKey) {
        throw new Error("Wallet not connected")
      }

      // Derive PDAs
      const [mintYes] = PublicKey.findProgramAddressSync(
        [Buffer.from("yes_mint"), new BN(seed).toArrayLike(Buffer, "le", 8)],
        PPM_PROGRAM_ID
      )
      
      const [mintNo] = PublicKey.findProgramAddressSync(
        [Buffer.from("no_mint"), new BN(seed).toArrayLike(Buffer, "le", 8)],
        PPM_PROGRAM_ID
      )

      const [market] = PublicKey.findProgramAddressSync(
        [Buffer.from("market"), new BN(seed).toArrayLike(Buffer, "le", 8)],
        PPM_PROGRAM_ID
      )

      const vaultYes = getAssociatedTokenAddressSync(mintYes, market, true)
      const vaultNo = getAssociatedTokenAddressSync(mintNo, market, true)
      const vaultUsdc = getAssociatedTokenAddressSync(mintUsdc, market, true)

      // Metadata accounts
      const [metadataYes] = PublicKey.findProgramAddressSync(
        [Buffer.from("metadata"), new PublicKey("metaqbxxUerdq28cj1RbAWkYQm3ybzjb6a8bt518x1s").toBuffer(), mintYes.toBuffer()],
        new PublicKey("metaqbxxUerdq28cj1RbAWkYQm3ybzjb6a8bt518x1s")
      )

      const [metadataNo] = PublicKey.findProgramAddressSync(
        [Buffer.from("metadata"), new PublicKey("metaqbxxUerdq28cj1RbAWkYQm3ybzjb6a8bt518x1s").toBuffer(), mintNo.toBuffer()],
        new PublicKey("metaqbxxUerdq28cj1RbAWkYQm3ybzjb6a8bt518x1s")
      )

      try {
        const tx = await program.methods
          .initialize(
            new BN(seed),
            name,
            tokenYesName,
            tokenYesSymbol,
            tokenNoName,
            tokenNoSymbol,
            tokenYesUri,
            tokenNoUri,
            fee,
            new BN(endTime)
          )
          .accountsStrict({
            signer: publicKey,
            mintYes: mintYes,
            mintNo: mintNo,
            mintUsdc: mintUsdc,
            vaultYes: vaultYes,
            vaultNo: vaultNo,
            vaultUsdc: vaultUsdc,
            metadataYes: metadataYes,
            metadataNo: metadataNo,
            market: market,
            systemProgram: SystemProgram.programId,
            tokenProgram: TOKEN_PROGRAM_ID,
            tokenMetadataProgram: new PublicKey("metaqbxxUerdq28cj1RbAWkYQm3ybzjb6a8bt518x1s"),
            associatedTokenProgram: ASSOCIATED_TOKEN_PROGRAM_ID,
            rent: new PublicKey("SysvarRent111111111111111111111111111111111"),
          })
          .rpc()

        toast.success("Market created successfully!");
        return { tx, market, mintYes, mintNo }
      } catch (error) {
        console.error('Error creating market:', error)
        toast.error(`Market creation failed: ${(error as Error).message}`)
        throw error
      }
    },
    onError: (error) => {
      toast.error(`Market creation failed: ${error.message}`)
    }
  })

  return {
    initializeMutation,
  }
}

export function usePpmClaim() {
  const { program } = usePpmProgram()
  const { publicKey } = useWallet()

  const claimMutation = useMutation({
    mutationFn: async ({
      market,
      mintYes,
      mintNo,
      mintUsdc,
      isYes
    }: {
      market: PublicKey,
      mintYes: PublicKey,
      mintNo: PublicKey,
      mintUsdc: PublicKey,
      isYes: boolean
    }) => {
      if (!publicKey) {
        throw new Error("Wallet not connected")
      }

      const vaultYes = getAssociatedTokenAddressSync(mintYes, market, true)
      const vaultNo = getAssociatedTokenAddressSync(mintNo, market, true)
      const vaultUsdc = getAssociatedTokenAddressSync(mintUsdc, market, true)
      
      const userAtaYes = getAssociatedTokenAddressSync(mintYes, publicKey, false)
      const userAtaNo = getAssociatedTokenAddressSync(mintNo, publicKey, false)
      const userAtaUsdc = getAssociatedTokenAddressSync(mintUsdc, publicKey, false)

      try {
        const tx = await program.methods
          .claim(isYes)
          .accountsStrict({
            user: publicKey,
            mintYes: mintYes,
            mintNo: mintNo,
            mintUsdc: mintUsdc,
            vaultYes: vaultYes,
            vaultNo: vaultNo,
            vaultUsdc: vaultUsdc,
            userAtaYes: userAtaYes,
            userAtaNo: userAtaNo,
            userAtaUsdc: userAtaUsdc,
            market: market,
            tokenProgram: TOKEN_PROGRAM_ID,
            associatedTokenProgram: ASSOCIATED_TOKEN_PROGRAM_ID,
            systemProgram: SystemProgram.programId,
          })
          .rpc()

        toast.success("Claim successful!");
        return tx
      } catch (error) {
        console.error('Error claiming:', error)
        toast.error(`Claim failed: ${(error as Error).message}`)
        throw error
      }
    },
    onError: (error) => {
      toast.error(`Claim failed: ${error.message}`)
    }
  })

  return {
    claimMutation,
  }
}

export function usePpmAddLiquidity() {
  const { program } = usePpmProgram()
  const { publicKey } = useWallet()

  const addLiquidityMutation = useMutation({
    mutationFn: async ({
      market,
      mintYes,
      mintNo,
      mintUsdc,
      maxYes,
      maxNo,
      expiration = Math.floor(Date.now() / 1000) + 60
    }: {
      market: PublicKey,
      mintYes: PublicKey,
      mintNo: PublicKey,
      mintUsdc: PublicKey,
      maxYes: number,
      maxNo: number,
      expiration?: number
    }) => {
      if (!publicKey) {
        throw new Error("Wallet not connected")
      }

      const vaultYes = getAssociatedTokenAddressSync(mintYes, market, true)
      const vaultNo = getAssociatedTokenAddressSync(mintNo, market, true)
      const vaultUsdc = getAssociatedTokenAddressSync(mintUsdc, market, true)

      try {
        const tx = await program.methods
          .addLiquidity(
            new BN(maxYes),
            new BN(maxNo),
            new BN(expiration)
          )
          .accountsStrict({
            user: publicKey,
            mintYes: mintYes,
            mintNo: mintNo,
            mintUsdc: mintUsdc,
            vaultYes: vaultYes,
            vaultNo: vaultNo,
            vaultUsdc: vaultUsdc,
            market: market,
            tokenProgram: TOKEN_PROGRAM_ID,
            associatedTokenProgram: ASSOCIATED_TOKEN_PROGRAM_ID,
            systemProgram: SystemProgram.programId,
          })
          .rpc()

        toast.success("Liquidity added successfully!");
        return tx
      } catch (error) {
        console.error('Error adding liquidity:', error)
        toast.error(`Add liquidity failed: ${(error as Error).message}`)
        throw error
      }
    },
    onError: (error) => {
      toast.error(`Add liquidity failed: ${error.message}`)
    }
  })

  return {
    addLiquidityMutation,
  }
}
