"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { usePpmInitialize } from "@/components/cricbet/cricbet-data-access"
import { useWallet } from "@solana/wallet-adapter-react"
import { PublicKey } from "@solana/web3.js"
import { toast } from "react-hot-toast"
import { Glow } from "@/components/glow"

const USDC_MINT = new PublicKey("4zMMC9srt5Ri5X14GAgXhaHii3GnPAEERYPJgZJDncDU") // Mainnet USDC

export default function Page() {
  const { publicKey } = useWallet()
  const { initializeMutation } = usePpmInitialize()
  const [isOpen, setIsOpen] = useState(false)
  
  const [formData, setFormData] = useState({
    name: "",
    tokenYesName: "",
    tokenYesSymbol: "",
    tokenNoName: "",
    tokenNoSymbol: "",
    tokenYesUri: "",
    tokenNoUri: "",
    fee: 2, // 2% default fee
    endTime: "",
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!publicKey) {
      toast.error("Please connect your wallet")
      return
    }

    if (!formData.name || !formData.tokenYesName || !formData.tokenNoName) {
      toast.error("Please fill in all required fields")
      return
    }

    const endTime = formData.endTime ? Math.floor(new Date(formData.endTime).getTime() / 1000) : Math.floor(Date.now() / 1000) + (7 * 24 * 60 * 60) // 7 days from now

    try {
      const seed = Math.floor(Math.random() * 1000000) // Random seed
      
      await initializeMutation.mutateAsync({
        seed,
        name: formData.name,
        tokenYesName: formData.tokenYesName,
        tokenYesSymbol: formData.tokenYesSymbol || "YES",
        tokenNoName: formData.tokenNoName,
        tokenNoSymbol: formData.tokenNoSymbol || "NO",
        tokenYesUri: formData.tokenYesUri || "",
        tokenNoUri: formData.tokenNoUri || "",
        fee: formData.fee,
        endTime,
        mintUsdc: USDC_MINT
      })

      // Reset form
      setFormData({
        name: "",
        tokenYesName: "",
        tokenYesSymbol: "",
        tokenNoName: "",
        tokenNoSymbol: "",
        tokenYesUri: "",
        tokenNoUri: "",
        fee: 2,
        endTime: "",
      })
      
      setIsOpen(false)
    } catch (error) {
      console.error("Error creating market:", error)
    }
  }

  const handleInputChange = (field: string, value: string | number) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  if (!publicKey) {
    return null
  }

  return (
    <>
      <Button 
        onClick={() => setIsOpen(true)}
        className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold px-6 py-2 rounded-lg transition-all duration-200 shadow-lg hover:shadow-xl"
      >
        Create Market
      </Button>

      {isOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <Glow className="rounded-2xl">
            <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
              <CardHeader>
                <CardTitle className="text-2xl font-bold text-center">Create New Prediction Market</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-6">
                  {/* Market Name */}
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Market Question *</label>
                    <Input
                      placeholder="e.g., Will Bitcoin reach $100k by end of 2024?"
                      value={formData.name}
                      onChange={(e) => handleInputChange("name", e.target.value)}
                      required
                    />
                  </div>

                  {/* Yes Token */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Yes Token Name *</label>
                      <Input
                        placeholder="e.g., Bitcoin Yes"
                        value={formData.tokenYesName}
                        onChange={(e) => handleInputChange("tokenYesName", e.target.value)}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Yes Token Symbol</label>
                      <Input
                        placeholder="e.g., BTCYES"
                        value={formData.tokenYesSymbol}
                        onChange={(e) => handleInputChange("tokenYesSymbol", e.target.value)}
                      />
                    </div>
                  </div>

                  {/* No Token */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium">No Token Name *</label>
                      <Input
                        placeholder="e.g., Bitcoin No"
                        value={formData.tokenNoName}
                        onChange={(e) => handleInputChange("tokenNoName", e.target.value)}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium">No Token Symbol</label>
                      <Input
                        placeholder="e.g., BTCNO"
                        value={formData.tokenNoSymbol}
                        onChange={(e) => handleInputChange("tokenNoSymbol", e.target.value)}
                      />
                    </div>
                  </div>

                  {/* Token URIs */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Yes Token URI</label>
                      <Input
                        placeholder="https://example.com/yes-metadata.json"
                        value={formData.tokenYesUri}
                        onChange={(e) => handleInputChange("tokenYesUri", e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium">No Token URI</label>
                      <Input
                        placeholder="https://example.com/no-metadata.json"
                        value={formData.tokenNoUri}
                        onChange={(e) => handleInputChange("tokenNoUri", e.target.value)}
                      />
                    </div>
                  </div>

                  {/* Fee and End Time */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Trading Fee (%)</label>
                      <Input
                        type="number"
                        min="0"
                        max="10"
                        step="0.1"
                        value={formData.fee}
                        onChange={(e) => handleInputChange("fee", parseFloat(e.target.value) || 0)}
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium">End Time</label>
                      <Input
                        type="datetime-local"
                        value={formData.endTime}
                        onChange={(e) => handleInputChange("endTime", e.target.value)}
                      />
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-4 pt-4">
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
                      disabled={initializeMutation.isPending}
                      className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white"
                    >
                      {initializeMutation.isPending ? "Creating..." : "Create Market"}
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
