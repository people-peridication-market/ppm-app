"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { usePpmAddLiquidity } from "@/components/ppm/ppm-data-access"
import { useWallet } from "@solana/wallet-adapter-react"
import { PublicKey } from "@solana/web3.js"
import { toast } from "react-hot-toast"
import { Glow } from "@/components/glow"

interface LiquidityManagementProps {
  market: PublicKey
  mintYes: PublicKey
  mintNo: PublicKey
  mintUsdc: PublicKey
}

export function LiquidityManagement({ market, mintYes, mintNo, mintUsdc }: LiquidityManagementProps) {
  const { publicKey } = useWallet()
  const { addLiquidityMutation } = usePpmAddLiquidity()
  const [isOpen, setIsOpen] = useState(false)
  const [maxYes, setMaxYes] = useState("")
  const [maxNo, setMaxNo] = useState("")

  const handleAddLiquidity = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!publicKey) {
      toast.error("Please connect your wallet")
      return
    }

    if (!maxYes || !maxNo) {
      toast.error("Please enter amounts for both Yes and No tokens")
      return
    }

    const maxYesAmount = parseFloat(maxYes)
    const maxNoAmount = parseFloat(maxNo)

    if (maxYesAmount <= 0 || maxNoAmount <= 0) {
      toast.error("Amounts must be greater than 0")
      return
    }

    try {
      // Convert to lamports (assuming 6 decimals for USDC)
      const maxYesLamports = Math.floor(maxYesAmount * 1_000_000)
      const maxNoLamports = Math.floor(maxNoAmount * 1_000_000)
      
      await addLiquidityMutation.mutateAsync({
        market,
        mintYes,
        mintNo,
        mintUsdc,
        maxYes: maxYesLamports,
        maxNo: maxNoLamports
      })

      // Reset form
      setMaxYes("")
      setMaxNo("")
      setIsOpen(false)
    } catch (error) {
      console.error("Error adding liquidity:", error)
    }
  }

  if (!publicKey) {
    return null
  }

  return (
    <>
      <Button 
        onClick={() => setIsOpen(true)}
        variant="outline"
        className="border-green-500 text-green-500 hover:bg-green-500/10"
      >
        Add Liquidity
      </Button>

      {isOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <Glow className="rounded-2xl">
            <Card className="w-full max-w-md">
              <CardHeader>
                <CardTitle className="text-xl font-bold text-center">Add Liquidity</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleAddLiquidity} className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Max Yes Tokens (USDC)</label>
                    <Input
                      type="number"
                      step="0.01"
                      min="0"
                      placeholder="0.00"
                      value={maxYes}
                      onChange={(e) => setMaxYes(e.target.value)}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium">Max No Tokens (USDC)</label>
                    <Input
                      type="number"
                      step="0.01"
                      min="0"
                      placeholder="0.00"
                      value={maxNo}
                      onChange={(e) => setMaxNo(e.target.value)}
                      required
                    />
                  </div>

                  <div className="bg-blue-50 dark:bg-blue-950/20 p-3 rounded-lg">
                    <p className="text-sm text-blue-700 dark:text-blue-300">
                      <strong>Note:</strong> You'll need to have the corresponding USDC tokens in your wallet. 
                      The system will create equal amounts of Yes and No tokens based on your input.
                    </p>
                  </div>

                  <div className="flex gap-3 pt-2">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setIsOpen(false)}
                      className="flex-1"
                    >
                      Cancel
                    </Button>
                    <Button
                      type="submit"
                      disabled={addLiquidityMutation.isPending}
                      className="flex-1 bg-green-600 hover:bg-green-700 text-white"
                    >
                      {addLiquidityMutation.isPending ? "Adding..." : "Add Liquidity"}
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </Glow>
        </div>
      )}
    </>
  )
}
