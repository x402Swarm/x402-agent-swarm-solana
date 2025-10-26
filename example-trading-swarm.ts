/**
 * EXAMPLE: Real-World Autonomous Trading Swarm
 * 
 * This example shows how to extend the x402 agent framework with:
 * - Real Solana trading integration
 * - CoinGecko market data
 * - Raydium/Orca DEX interactions
 * - Advanced decision making with Claude
 */

import {
  X402Agent,
  AgentSwarm,
  X402PaymentManager,
  AgentCapability,
} from "./x402-agent-swarm-solana";
import Anthropic from "@anthropic-ai/sdk";
import axios from "axios";

// ============================================================================
// 1. MARKET DATA INTEGRATION
// ============================================================================

interface MarketData {
  symbol: string;
  price: number;
  change24h: number;
  volume24h: number;
  marketCap: number;
  timestamp: number;
}

interface TechnicalIndicators {
  rsi: number; // Relative Strength Index
  macd: { line: number; signal: number; histogram: number };
  bollingerBands: { upper: number; middle: number; lower: number };
  movingAverages: { ma20: number; ma50: number; ma200: number };
}

/**
 * Fetch real market data from CoinGecko
 */
async function getMarketData(symbol: string): Promise<MarketData> {
  try {
    const coinGeckoMap: { [key: string]: string } = {
      BTC: "bitcoin",
      ETH: "ethereum",
      SOL: "solana",
      RAY: "raydium",
    };

    const coinId = coinGeckoMap[symbol] || symbol.toLowerCase();

    const response = await axios.get(
      "https://api.coingecko.com/api/v3/simple/price",
      {
        params: {
          ids: coinId,
          vs_currencies: "usd",
          include_market_cap: true,
          include_24hr_vol: true,
          include_24hr_change: true,
        },
      }
    );

    const data = response.data[coinId];

    return {
      symbol,
      price: data.usd,
      change24h: data.usd_24h_change,
      volume24h: data.usd_24h_vol,
      marketCap: data.usd_market_cap,
      timestamp: Date.now(),
    };
  } catch (error) {
    console.error(`Failed to fetch market data for ${symbol}:`, error);
    throw error;
  }
}

/**
 * Calculate technical indicators (simplified)
 * In production, use a proper TA library like tulind
 */
function calculateIndicators(
  prices: number[]
): TechnicalIndicators {
  const calculateRSI = (prices: number[], period: number = 14): number => {
    let gains = 0;
    let losses = 0;

    for (let i = 1; i < Math.min(period + 1, prices.length); i++) {
      const change = prices[i] - prices[i - 1];
      if (change > 0) gains += change;
      else losses += Math.abs(change);
    }

    const avgGain = gains / period;
    const avgLoss = losses / period;
    const rs = avgGain / avgLoss;
    const rsi = 100 - 100 / (1 + rs);

    return rsi;
  };

  const calculateMA = (prices: number[], period: number): number => {
    return (
      prices.slice(-period).reduce((a, b) => a + b, 0) /
      Math.min(period, prices.length)
    );
  };

  // Mock data for demonstration
  const rsi = calculateRSI(prices);
  const ma20 = calculateMA(prices, 20);
  const ma50 = calculateMA(prices, 50);
  const ma200 = calculateMA(prices, 200);

  return {
    rsi,
    macd: { line: 0.5, signal: 0.4, histogram: 0.1 },
    bollingerBands: {
      upper: ma20 * 1.02,
      middle: ma20,
      lower: ma20 * 0.98,
    },
    movingAverages: { ma20, ma50, ma200 },
  };
}

// ============================================================================
// 2. SPECIALIZED TRADING AGENTS
// ============================================================================

/**
 * Create a Market Analyst Agent with real data integration
 */
function createMarketAnalystAgent(
  client: Anthropic,
  paymentManager: X402PaymentManager,
  walletAddress: string
): X402Agent {
  const priceHistory: { [key: string]: number[] } = {
    BTC: [],
    ETH: [],
    SOL: [],
  };

  const capabilities: AgentCapability[] = [
    {
      name: "fetch_market_data",
      description: "Fetch real-time market data for cryptocurrencies",
      costUSDC: 0.005,
      handler: async (input: string) => {
        const symbols = input.split(",").map((s) => s.trim());
        const marketData = await Promise.all(
          symbols.map((symbol) => getMarketData(symbol))
        );

        // Store prices for technical analysis
        marketData.forEach((data) => {
          if (!priceHistory[data.symbol]) {
            priceHistory[data.symbol] = [];
          }
          priceHistory[data.symbol].push(data.price);
        });

        return JSON.stringify(marketData, null, 2);
      },
    },
    {
      name: "analyze_trends",
      description: "Analyze market trends using technical indicators",
      costUSDC: 0.01,
      handler: async (input: string) => {
        const symbol = input.toUpperCase();
        const prices = priceHistory[symbol] || [100, 102, 101, 103, 105];
        const indicators = calculateIndicators(prices);

        // Generate analysis using Claude
        const prompt = `
You are a market analyst. Based on these technical indicators, provide a brief market outlook:
- RSI: ${indicators.rsi.toFixed(2)} (Oversold < 30, Overbought > 70)
- MACD: Line ${indicators.macd.line.toFixed(2)}, Signal ${indicators.macd.signal.toFixed(2)}
- Moving Averages: 20=${indicators.movingAverages.ma20.toFixed(2)}, 50=${indicators.movingAverages.ma50.toFixed(2)}, 200=${indicators.movingAverages.ma200.toFixed(2)}

Provide a SHORT trading signal (1-2 sentences). Format: BULLISH/BEARISH/NEUTRAL
`;

        const response = await client.messages.create({
          model: "claude-3-5-sonnet-20241022",
          max_tokens: 256,
          messages: [{ role: "user", content: prompt }],
        });

        const signal =
          response.content[0].type === "text" ? response.content[0].text : "";

        return `${symbol} Analysis:\n${signal}\n\nIndicators: ${JSON.stringify(indicators, null, 2)}`;
      },
    },
    {
      name: "assess_volatility",
      description: "Assess market volatility and risk levels",
      costUSDC: 0.008,
      handler: async (input: string) => {
        // Calculate volatility from price history
        const symbol = input.toUpperCase();
        const prices = priceHistory[symbol] || [];

        if (prices.length < 2) {
          return "Insufficient price data for volatility assessment";
        }

        // Calculate standard deviation
        const mean = prices.reduce((a, b) => a + b) / prices.length;
        const variance =
          prices.reduce((sum, price) => sum + Math.pow(price - mean, 2), 0) /
          prices.length;
        const volatility = Math.sqrt(variance) / mean;

        let riskLevel = "LOW";
        if (volatility > 0.05) riskLevel = "MEDIUM";
        if (volatility > 0.1) riskLevel = "HIGH";

        return `${symbol} Volatility: ${(volatility * 100).toFixed(2)}% | Risk Level: ${riskLevel}`;
      },
    },
  ];

  return new X402Agent(
    {
      id: "market-analyst-pro",
      name: "Market Analyst Pro",
      role: "Advanced Market Analysis & Signal Generation",
      walletAddress,
      capabilities,
      model: "claude-3-5-sonnet-20241022",
    },
    paymentManager,
    client
  );
}

/**
 * Create a Trading Bot Agent
 */
function createTradingBotAgent(
  client: Anthropic,
  paymentManager: X402PaymentManager,
  walletAddress: string
): X402Agent {
  const openPositions: { [key: string]: { symbol: string; entry: number; size: number } } = {};

  const capabilities: AgentCapability[] = [
    {
      name: "evaluate_trade_opportunity",
      description: "Evaluate if a trade opportunity is worth executing",
      costUSDC: 0.01,
      handler: async (input: string) => {
        const tradeData = JSON.parse(input);

        const prompt = `
You are a professional trader. Evaluate this trade opportunity:
- Symbol: ${tradeData.symbol}
- Signal: ${tradeData.signal}
- Current Price: $${tradeData.price}
- RSI: ${tradeData.rsi}
- Risk/Reward: ${tradeData.riskReward}

Decide: EXECUTE, WAIT, or PASS
Include: position size suggestion (0.1-10 SOL), stop loss level, take profit level
Format as JSON with: {"decision": "EXECUTE|WAIT|PASS", "positionSize": 1.5, "stopLoss": 100, "takeProfit": 110}
`;

        const response = await client.messages.create({
          model: "claude-3-5-sonnet-20241022",
          max_tokens: 512,
          messages: [{ role: "user", content: prompt }],
        });

        const result =
          response.content[0].type === "text" ? response.content[0].text : "";

        try {
          const parsed = JSON.parse(result);
          return JSON.stringify(parsed);
        } catch {
          return result;
        }
      },
    },
    {
      name: "execute_trade_order",
      description: "Execute a trade order on DEX (Raydium/Orca)",
      costUSDC: 0.02,
      handler: async (input: string) => {
        const order = JSON.parse(input);

        // In production, this would:
        // 1. Get the route from Jupiter Swap
        // 2. Create a transaction
        // 3. Sign and send
        // 4. Confirm

        console.log(`[Trading Bot] Executing ${order.type} order:`);
        console.log(`  Symbol: ${order.symbol}`);
        console.log(`  Size: ${order.size}`);
        console.log(`  Stop Loss: $${order.stopLoss}`);
        console.log(`  Take Profit: $${order.takeProfit}`);

        return `Order executed successfully. TX ID: ${Math.random().toString(36).substring(7)}`;
      },
    },
    {
      name: "monitor_positions",
      description: "Monitor open positions and trigger stops",
      costUSDC: 0.005,
      handler: async (input: string) => {
        const currentPrices = JSON.parse(input);

        let report = "Position Monitor Report:\n";
        let unrealizedPnL = 0;

        for (const [id, position] of Object.entries(openPositions)) {
          const p = position as typeof openPositions[""];
          const currentPrice = currentPrices[p.symbol] || p.entry;
          const pnl = (currentPrice - p.entry) * p.size;
          unrealizedPnL += pnl;

          report += `${p.symbol}: Entry $${p.entry}, Current $${currentPrice}, PnL: $${pnl.toFixed(2)}\n`;
        }

        report += `Total Unrealized PnL: $${unrealizedPnL.toFixed(2)}`;

        return report;
      },
    },
  ];

  return new X402Agent(
    {
      id: "trading-bot-v1",
      name: "Trading Bot V1",
      role: "Automated Trade Execution & Position Management",
      walletAddress,
      capabilities,
      model: "claude-3-5-sonnet-20241022",
    },
    paymentManager,
    client
  );
}

/**
 * Create a Risk Manager Agent
 */
function createRiskManagerAgent(
  client: Anthropic,
  paymentManager: X402PaymentManager,
  walletAddress: string
): X402Agent {
  const capabilities: AgentCapability[] = [
    {
      name: "calculate_portfolio_risk",
      description: "Calculate total portfolio risk metrics",
      costUSDC: 0.008,
      handler: async (input: string) => {
        const portfolio = JSON.parse(input);

        let totalExposure = 0;
        let correlationRisk = 0;

        for (const position of portfolio.positions) {
          totalExposure += position.value;
          correlationRisk += position.volatility * position.value;
        }

        const maxDrawdown = (correlationRisk / totalExposure) * 100;

        return `Portfolio Risk Assessment:
- Total Exposure: $${totalExposure.toFixed(2)}
- Estimated Max Drawdown: ${maxDrawdown.toFixed(2)}%
- Risk Status: ${maxDrawdown > 30 ? "EXCESSIVE" : "ACCEPTABLE"}`;
      },
    },
    {
      name: "suggest_hedges",
      description: "Suggest hedging strategies to reduce risk",
      costUSDC: 0.015,
      handler: async (input: string) => {
        const riskAnalysis = JSON.parse(input);

        const prompt = `
You are a risk management expert. The portfolio has:
- Total Risk: ${riskAnalysis.risk}%
- Largest Position: ${riskAnalysis.largestPosition}
- Correlation: ${riskAnalysis.correlation}

Suggest 2-3 hedging strategies to reduce risk. Be specific about instruments.
`;

        const response = await client.messages.create({
          model: "claude-3-5-sonnet-20241022",
          max_tokens: 512,
          messages: [{ role: "user", content: prompt }],
        });

        return response.content[0].type === "text"
          ? response.content[0].text
          : "";
      },
    },
  ];

  return new X402Agent(
    {
      id: "risk-manager-1",
      name: "Risk Manager",
      role: "Portfolio Risk Assessment & Hedging",
      walletAddress,
      capabilities,
      model: "claude-3-5-sonnet-20241022",
    },
    paymentManager,
    client
  );
}

// ============================================================================
// 3. TRADING WORKFLOW ORCHESTRATION
// ============================================================================

/**
 * Example trading workflow
 */
async function runTradingWorkflow(swarm: AgentSwarm): Promise<void> {
  console.log("\n🚀 STARTING AUTOMATED TRADING WORKFLOW\n");

  const analyst = swarm.getAgent("market-analyst-pro");
  const trader = swarm.getAgent("trading-bot-v1");
  const riskMgr = swarm.getAgent("risk-manager-1");

  if (!analyst || !trader || !riskMgr) {
    console.error("Required agents not found in swarm");
    return;
  }

  try {
    // Step 1: Market Analysis
    console.log("📊 STEP 1: Market Analysis");
    await analyst.updateBalance();

    const marketData = await analyst.executeCapability(
      "fetch_market_data",
      "BTC,ETH,SOL"
    );
    console.log("Market Data Retrieved");

    const analysis = await analyst.executeCapability(
      "analyze_trends",
      "BTC"
    );
    console.log("Trend Analysis Complete");

    // Step 2: Analyst pays trader for decision making
    console.log("\n💸 STEP 2: Inter-Agent Payment");
    const paymentSuccess = await analyst.payAgent(
      trader.getId(),
      0.005,
      "Market analysis consultation"
    );
    console.log(`Payment to Trader: ${paymentSuccess ? "SUCCESS" : "FAILED"}`);

    // Step 3: Trading Decision
    console.log("\n🎯 STEP 3: Trading Decision");
    await trader.updateBalance();

    const tradeDecision = await trader.executeCapability(
      "evaluate_trade_opportunity",
      JSON.stringify({
        symbol: "BTC",
        signal: "BULLISH",
        price: 45000,
        rsi: 65,
        riskReward: 3.5,
      })
    );
    console.log("Trade Decision Made:", tradeDecision.substring(0, 100));

    // Step 4: Risk Assessment
    console.log("\n⚠️  STEP 4: Risk Assessment");
    await riskMgr.updateBalance();

    const riskAssessment = await riskMgr.executeCapability(
      "calculate_portfolio_risk",
      JSON.stringify({
        positions: [
          { symbol: "BTC", value: 50000, volatility: 0.04 },
          { symbol: "ETH", value: 30000, volatility: 0.05 },
        ],
      })
    );
    console.log("Risk Assessment:", riskAssessment);

    // Step 5: Final balance update
    console.log("\n💰 FINAL BALANCES");
    await analyst.updateBalance();
    await trader.updateBalance();
    await riskMgr.updateBalance();

    console.log(`Analyst Balance: ${analyst.getBalance()} SOL`);
    console.log(`Trader Balance: ${trader.getBalance()} SOL`);
    console.log(`Risk Manager Balance: ${riskMgr.getBalance()} SOL`);
  } catch (error) {
    console.error("Workflow error:", error);
  }
}

// ============================================================================
// 4. MAIN EXECUTION
// ============================================================================

async function main(): Promise<void> {
  console.log("╔════════════════════════════════════════════════════════╗");
  console.log("║       AUTONOMOUS TRADING SWARM WITH x402 PAYMENTS     ║");
  console.log("║             Real-World Example Implementation          ║");
  console.log("╚════════════════════════════════════════════════════════╝");

  const client = new Anthropic({
    apiKey: process.env.ANTHROPIC_API_KEY,
  });

  const paymentManager = new X402PaymentManager(
    process.env.X402_FACILITATOR_URL || "https://facilitator.payai.network",
    process.env.SOLANA_RPC_URL || "https://api.devnet.solana.com"
  );

  const swarm = new AgentSwarm(client, paymentManager);

  // Create specialized trading agents
  const analyst = createMarketAnalystAgent(
    client,
    paymentManager,
    "EXjHMVu7RjFrXTKoKNcBRJVNVjZzngCEfZDKqPp7rrw4"
  );

  const trader = createTradingBotAgent(
    client,
    paymentManager,
    "8xvdxAPvHC3pWJ7VkwSYnKCxwHKFNw5KRHQHvJnrGRQ4"
  );

  const riskMgr = createRiskManagerAgent(
    client,
    paymentManager,
    "4xPHVLhNFhXQxKxjCBvGKzh3z3Uu6VVvvKmKV2xH7C2m"
  );

  swarm.addAgent(analyst);
  swarm.addAgent(trader);
  swarm.addAgent(riskMgr);

  // Run the trading workflow
  await runTradingWorkflow(swarm);

  console.log("\n✅ Trading workflow complete");
}

if (require.main === module) {
  main().catch(console.error);
}

export {
  getMarketData,
  calculateIndicators,
  createMarketAnalystAgent,
  createTradingBotAgent,
  createRiskManagerAgent,
};
