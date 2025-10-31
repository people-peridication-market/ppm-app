'use client'

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Glow, GlowArea } from "@/components/glow";
import Link from "next/link";
import { useppmProgram } from "@/components/ppm/ppm-data-access";
import { MarketCreation } from "@/components/market-creation";

export default function Page() {
    const { accountsQuery } = useppmProgram();

    if (!accountsQuery) {
        return (
            <GlowArea size={200}>
                <main className="flex-1 container p-3 sm:p-6">
                    <div className="text-center">Loading markets...</div>
                </main>
            </GlowArea>
        );
    }

    // Handle loading state
    if (accountsQuery.isLoading) {
        return (
            <GlowArea size={200}>
                <main className="flex-1 container p-3 sm:p-6">
                    <div className="text-center">Loading markets...</div>
                </main>
            </GlowArea>
        );
    }
    
    // Handle error state
    if (accountsQuery.isError) {
        return (
            <GlowArea size={200}>
                <main className="flex-1 container p-3 sm:p-6">
                    <div className="text-center text-red-500">
                        Error loading markets: {(accountsQuery.error as Error).message}
                    </div>
                </main>
            </GlowArea>
        );
    }

    // Now it's safe to log (accountsQuery will be defined and not loading/error)
    console.log("accountsQuery", accountsQuery.data);

    // Extract market data
    const markets = accountsQuery.data || [];
    
    return (
        <GlowArea size={200}>
            <main className="flex-1 container p-3 sm:p-6">
                {/* Header with Create Market Button */}
                <div className="flex justify-between items-center mb-8">
                    <div>
                        <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                            Prediction Markets
                        </h1>
                        <p className="text-muted-foreground mt-2">
                            Trade on the outcome of future events with decentralized prediction markets
                        </p>
                    </div>
                    <MarketCreation />
                </div>

                {/* Markets Grid */}
                <div className="grid gap-4 sm:gap-6 lg:gap-8 sm:grid-cols-2 lg:grid-cols-3">
                    {markets.map((market) => {
                        const marketAccount = market.account;
                        const marketPublicKey = market.publicKey;
                        
                        // Use the correct field names from PPM market account structure
                        const title = marketAccount.marketName || "Untitled Market";
                        
                        // Display total liquidity in USDC (assuming 6 decimals)
                        const totalLiquidity = marketAccount.totalLiquidity 
                            ? `${(marketAccount.totalLiquidity.toNumber() / 1_000_000).toFixed(2)} USDC` 
                            : "0 USDC";
                        
                        // Display locked/settled status
                        const status = marketAccount.settled 
                            ? "Settled" 
                            : marketAccount.locked 
                                ? "Locked" 
                                : "Active";
                        
                        // Format end time (convert from Unix timestamp to readable date)
                        const endTime = marketAccount.endTime 
                            ? new Date(marketAccount.endTime.toNumber() * 1000).toLocaleDateString() 
                            : "No end date";
                        
                        return (
                            <Link key={marketPublicKey.toString()} href={`/event/${marketPublicKey.toString()}`}>
                                <Glow className="rounded-xl">
                                    <Card className="h-full hover:shadow-2xl transition-all duration-300 border-0 bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-sm">
                                        <CardHeader className="pb-4">
                                            <CardTitle className="flex items-start justify-between gap-4 text-lg">
                                                <span className="line-clamp-2">{title}</span>
                                                <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                                                    marketAccount.settled 
                                                        ? "bg-gray-500/20 text-gray-400" 
                                                        : marketAccount.locked 
                                                            ? "bg-yellow-500/20 text-yellow-400" 
                                                            : "bg-green-500/20 text-green-400"
                                                }`}>
                                                    {status}
                                                </span>
                                            </CardTitle>
                                        </CardHeader>
                                        <CardContent className="space-y-4">
                                            <div className="space-y-2">
                                                <div className="flex justify-between items-center text-sm">
                                                    <span className="text-muted-foreground">Total Liquidity:</span>
                                                    <span className="font-medium text-green-400">{totalLiquidity}</span>
                                                </div>
                                                <div className="flex justify-between items-center text-sm">
                                                    <span className="text-muted-foreground">Trading Fee:</span>
                                                    <span className="font-medium">{marketAccount.fee / 100}%</span>
                                                </div>
                                                <div className="flex justify-between items-center text-sm">
                                                    <span className="text-muted-foreground">Ends:</span>
                                                    <span className="font-medium">{endTime}</span>
                                                </div>
                                            </div>
                                            
                                            {/* Market ID (truncated) */}
                                            <div className="pt-2 border-t border-white/10">
                                                <p className="text-xs text-muted-foreground font-mono">
                                                    {marketPublicKey.toString().slice(0, 8)}...{marketPublicKey.toString().slice(-8)}
                                                </p>
                                            </div>
                                        </CardContent>
                                        <CardFooter className="grid grid-cols-2 gap-3 pt-4">
                                            <Button 
                                                variant="outline" 
                                                className="w-full bg-green-500/10 border-green-500/30 text-green-400 hover:bg-green-500/20 hover:border-green-500/50 transition-all duration-200"
                                                disabled={marketAccount.locked || marketAccount.settled}
                                            >
                                                Buy Yes
                                            </Button>
                                            <Button 
                                                variant="outline" 
                                                className="w-full bg-red-500/10 border-red-500/30 text-red-400 hover:bg-red-500/20 hover:border-red-500/50 transition-all duration-200"
                                                disabled={marketAccount.locked || marketAccount.settled}
                                            >
                                                Buy No
                                            </Button>
                                        </CardFooter>
                                    </Card>
                                </Glow>
                            </Link>
                        );
                    })}
                </div>
            </main>
        </GlowArea>
    );
}
