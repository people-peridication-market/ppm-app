"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { usePpmClaim } from "@/components/ppm/ppm-data-access"
import { useWallet } from "@solana/wallet-adapter-react"
import { PublicKey } from "@solana/web3.js"
import { toast } from "react-hot-toast"
import { Glow } from "@/components/glow"

interface ClaimComponentProps {
  market: PublicKey
  mintYes: PublicKey
  mintNo: PublicKey
  mintUsdc: PublicKey
  isSettled: boolean
  isResolved: boolean // true if "Yes" won, false if "No" won
}

export function ClaimComponent({ market, mintYes, mintNo, mintUsdc, isSettled, isResolved }: ClaimComponentProps) {
  const { publicKey } = useWallet()
  const { claimMutation } = usePpmClaim()
  const [isOpen, setIsOpen] = useState(false)

  const handleClaim = async (isYes: boolean) => {
    if (!publicKey) {
      toast.error("Please connect your wallet")
      return
    }

    try {
      await claimMutation.mutateAsync({
        market,
        mintYes,
        mintNo,
        mintUsdc,
        isYes
      })

      setIsOpen(false)
    } catch (error) {
      console.error("Error claiming:", error)
    }
  }

  if (!publicKey || !isSettled) {
    return null
  }

  return (
    <>
      <Button 
        onClick={() => setIsOpen(true)}
        className="bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600 text-white font-semibold"
      >
        Claim Winnings
      </Button>

      {isOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <Glow className="rounded-2xl">
            <Card className="w-full max-w-md">
              <CardHeader>
                <CardTitle className="text-xl font-bold text-center">Claim Your Winnings</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="text-center">
                  <p className="text-sm text-muted-foreground mb-4">
                    This market has been settled. You can claim your winnings based on your position.
                  </p>
                  
                  <div className="bg-green-50 dark:bg-green-950/20 p-4 rounded-lg mb-4">
                    <p className="text-sm font-medium text-green-700 dark:text-green-300">
                      Market Result: <span className="font-bold">
                        {isResolved ? "YES" : "NO"} WON
                      </span>
                    </p>
                  </div>
                </div>

                <div className="space-y-3">
                  <Button
                    onClick={() => handleClaim(true)}
                    disabled={claimMutation.isPending}
                    className="w-full bg-green-600 hover:bg-green-700 text-white"
                  >
                    {claimMutation.isPending ? "Claiming Yes..." : "Claim Yes Tokens"}
                  </Button>
                  
                  <Button
                    onClick={() => handleClaim(false)}
                    disabled={claimMutation.isPending}
                    className="w-full bg-red-600 hover:bg-red-700 text-white"
                  >
                    {claimMutation.isPending ? "Claiming No..." : "Claim No Tokens"}
                  </Button>
                </div>

                <div className="bg-yellow-50 dark:bg-yellow-950/20 p-3 rounded-lg">
                  <p className="text-xs text-yellow-700 dark:text-yellow-300">
                    <strong>Note:</strong> You can claim both Yes and No tokens if you have them. 
                    Only the winning tokens will have value after settlement.
                  </p>
                </div>

                <Button
                  onClick={() => setIsOpen(false)}
                  variant="outline"
                  className="w-full"
                >
                  Close
                </Button>
              </CardContent>
            </Card>
          </Glow>
        </div>
      )}
    </>
  )
}
