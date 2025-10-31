// Here we export some useful types and functions for interacting with the Anchor program.
import { AnchorProvider, Program } from '@coral-xyz/anchor'
import { Cluster, PublicKey } from '@solana/web3.js'
import ppmIDL from '../target/idl/ppm.json'
import type { ppm } from '../target/types/ppm'

// Re-export the generated IDL and type
export { ppm, ppmIDL }

// The programId is imported from the program IDL.
export const ppm_PROGRAM_ID = new PublicKey(ppmIDL.address)

// This is a helper function to get the ppm Anchor program.
export function getppmProgram(provider: AnchorProvider, address?: PublicKey) {
  return new Program({ ...ppmIDL, address: address ? address.toBase58() : ppmIDL.address } as ppm, provider)
}

// This is a helper function to get the program ID for the ppm program depending on the cluster.
export function getppmProgramId(cluster: Cluster) {
  switch (cluster) {
    case 'devnet':
    case 'testnet':
      // This is the program ID for the ppm program on devnet and testnet.
      return new PublicKey('2MyBTmgixDjf3zZD4S48B1QugFejCxLdh9abgv87mgu2')
    case 'mainnet-beta':
    default:
      return ppm_PROGRAM_ID
  }
}
