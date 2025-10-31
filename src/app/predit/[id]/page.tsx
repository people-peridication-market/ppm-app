'use client'

import { Chart } from "@/components/chart";
import { Swap } from "@/components/swap";
import { LiquidityManagement } from "@/components/liquidity-management";
import { ClaimComponent } from "@/components/claim-component";
import { useRouter } from "next/navigation";
import { useppmProgramAccount } from "@/components/ppm/ppm-data-access";
import { PublicKey } from "@solana/web3.js";
import { GlowArea } from "@/components/glow";

export default function Page({
    params,
}: {
    params: { id: string }
}) {
    const router = useRouter();
    const id = params.id;
    
    let marketPublicKey: PublicKey;
    try {
        marketPublicKey = new PublicKey(id);
    } catch (error) {
        router.push("/");
        return null;
    }
    
    const { accountQuery } = useppmProgramAccount({ account: marketPublicKey });
    
    if (accountQuery.isLoading) {
        return <div className="p-8 text-center">Loading market data...</div>;
    }
    
    if (accountQuery.isError) {
        return (
            <div className="p-8 text-center text-red-500">
                Error loading market: {(accountQuery.error as Error).message}
            </div>
        );
    }
    
    const marketAccount = accountQuery.data;
    
    if (!marketAccount) {
        return <div className="p-8 text-center">Market not found</div>;
    }

    const mintUsdc = new PublicKey("4zMMC9srt5Ri5X14GAgXhaHii3GnPAEERYPJgZJDncDU"); // Mainnet USDC

    return (
        <GlowArea size={200}>
            <div className="relative h-full container mx-auto w-full p-8 grid grid-cols-1 lg:grid-cols-3 pb-16 gap-8">
                {/* Left Column - Chart and Market Info */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="space-y-4">
                        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                            {marketAccount.marketName}
                        </h1>
                        
                        {/* Market Status and Info */}
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            <div className="bg-white/5 backdrop-blur-sm rounded-lg p-4 border border-white/10">
                                <p className="text-sm text-muted-foreground">Status</p>
                                <p className={`font-semibold ${
                                    marketAccount.settled 
                                        ? "text-gray-400" 
                                        : marketAccount.locked 
                                            ? "text-yellow-400" 
                                            : "text-green-400"
                                }`}>
                                    {marketAccount.settled ? "Settled" : marketAccount.locked ? "Locked" : "Active"}
                                </p>
                            </div>
                            <div className="bg-white/5 backdrop-blur-sm rounded-lg p-4 border border-white/10">
                                <p className="text-sm text-muted-foreground">Total Liquidity</p>
                                <p className="font-semibold text-green-400">
                                    {(marketAccount.totalLiquidity.toNumber() / 1_000_000).toFixed(2)} USDC
                                </p>
                            </div>
                            <div className="bg-white/5 backdrop-blur-sm rounded-lg p-4 border border-white/10">
                                <p className="text-sm text-muted-foreground">Trading Fee</p>
                                <p className="font-semibold">{marketAccount.fee / 100}%</p>
                            </div>
                            <div className="bg-white/5 backdrop-blur-sm rounded-lg p-4 border border-white/10">
                                <p className="text-sm text-muted-foreground">End Time</p>
                                <p className="font-semibold">
                                    {marketAccount.endTime 
                                        ? new Date(marketAccount.endTime.toNumber() * 1000).toLocaleDateString() 
                                        : "No end date"
                                    }
                                </p>
                            </div>
                        </div>
                    </div>
                    
                    <Chart />
                </div>

                {/* Right Column - Trading and Management */}
                <div className="space-y-6">
                    <Swap 
                        market={marketPublicKey} 
                        mintYes={marketAccount.mintYes} 
                        mintNo={marketAccount.mintNo} 
                    />
                    
                    {/* Liquidity Management */}
                    <LiquidityManagement 
                        market={marketPublicKey}
                        mintYes={marketAccount.mintYes}
                        mintNo={marketAccount.mintNo}
                        mintUsdc={mintUsdc}
                    />
                    
                    {/* Claim Component for settled markets */}
                    {marketAccount.settled && (
                        <ClaimComponent 
                            market={marketPublicKey}
                            mintYes={marketAccount.mintYes}
                            mintNo={marketAccount.mintNo}
                            mintUsdc={mintUsdc}
                            isSettled={marketAccount.settled}
                            isResolved={true} // You might want to determine this based on actual market resolution
                        />
                    )}
                </div>
            </div>
        </GlowArea>
    )
}
