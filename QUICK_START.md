# X402 Agent Swarm - Quick Start (5 Minutes)

## What You Got

✅ **x402-agent-swarm-solana.ts** - Full autonomous agent framework  
✅ **example-trading-swarm.ts** - Real trading implementation  
✅ **SETUP_GUIDE.md** - Complete documentation  
✅ **package.json** - All dependencies configured  

## TL;DR - Run It Now

```bash
# 1. Create folder
mkdir swarm && cd swarm

# 2. Copy files here
# (copy all 4 files from outputs)

# 3. Install
npm install

# 4. Setup env
cat > .env << EOF
ANTHROPIC_API_KEY=your_key_here
SOLANA_RPC_URL=https://api.devnet.solana.com
X402_FACILITATOR_URL=https://facilitator.payai.network
EOF

# 5. Run (with Devnet - free SOL)
npm run dev
```

## Key Files Explained

### 1. **x402-agent-swarm-solana.ts** (~500 lines)
The complete framework:
- `X402PaymentManager` - Handles x402 payment protocol
- `X402Agent` - Individual AI agent with wallet
- `AgentSwarm` - Coordinates multiple agents
- Full working example

**What agents can do:**
- Make autonomous decisions using Claude
- Pay each other for services (USDC on Solana)
- Execute specialized tasks
- Coordinate as a swarm

### 2. **example-trading-swarm.ts** (~600 lines)
Production-ready trading example:
- Real market data from CoinGecko
- Technical indicator calculations
- AI-powered trade decisions
- Multi-agent trading workflow

**Three specialized agents:**
- **Market Analyst** - Analyzes trends, fetches data ($0.005-0.01 per task)
- **Trading Bot** - Executes trades, monitors positions ($0.02 per trade)
- **Risk Manager** - Assesses portfolio risk ($0.008-0.015 per task)

### 3. **SETUP_GUIDE.md** (~400 lines)
Deep documentation covering:
- Complete setup instructions
- How x402 payment protocol works
- How Solana integration works
- Deployment to production
- Performance optimization
- Real-world use cases

## How It Actually Works

### Payment Flow
```
Agent A wants data from Agent B
    ↓
Agent A creates x402 payment request (0.01 USDC)
    ↓
Facilitator receives & verifies signature
    ↓
Settlement happens on Solana blockchain
    ↓
Agent B receives USDC (< 1 second)
    ↓
Agent A accesses the data
```

### Agent Decision Loop
```
1. Task assigned → "Analyze market trends"
2. Agent checks balance → 2.5 SOL ✓
3. Claude decides action → "Execute analyze_trends capability"
4. Capability runs → Costs 0.01 USDC
5. Balance updated → 2.49 SOL
6. Result returned → "BTC is BULLISH"
```

## Customization

### Add New Capability to Agent

```typescript
const newCapability: AgentCapability = {
  name: "my_capability",
  description: "What this does",
  costUSDC: 0.01,
  handler: async (input: string) => {
    // Your code here
    return "Result";
  }
};

agent.capabilities.push(newCapability);
```

### Add New Agent to Swarm

```typescript
const myAgent = new X402Agent({
  id: "my-agent-1",
  name: "My Agent",
  role: "My Specialization",
  walletAddress: "SOL_ADDRESS_HERE",
  capabilities: [/* your capabilities */],
  model: "claude-3-5-sonnet-20241022"
}, paymentManager, client);

swarm.addAgent(myAgent);
```

### Connect Real DEX (Orca/Raydium)

```typescript
import { Jupiter } from "@jup-ag/api";

const executeTradeCapability: AgentCapability = {
  name: "execute_swap",
  costUSDC: 0.02,
  handler: async (input: string) => {
    const { inputToken, outputToken, amount } = JSON.parse(input);
    
    // Use Jupiter Aggregator
    const routes = await jupiter.computeRoutes({
      inputMint: inputToken,
      outputMint: outputToken,
      inputAmount: amount,
    });
    
    // Execute swap...
    return "Swap executed";
  }
};
```

## Troubleshooting

### ❌ "Insufficient balance"
```bash
# Check balance
solana balance SOL_WALLET_ADDRESS --url devnet

# Get free SOL (Devnet only)
solana airdrop 2 SOL_WALLET_ADDRESS --url devnet
```

### ❌ "Invalid Anthropic API key"
```bash
# Get key from https://console.anthropic.com
# Update .env file
ANTHROPIC_API_KEY=sk-ant-xxxxx
```

### ❌ "Solana RPC connection failed"
- Try: `https://api.devnet.solana.com`
- Or: `https://api.mainnet-beta.solana.com`
- Test: `curl https://api.devnet.solana.com -X POST -H "Content-Type: application/json" -d '{}' 2>/dev/null | head`

### ❌ "x402 facilitator unreachable"
```bash
# Test facilitator
curl https://facilitator.payai.network/status

# Update .env if needed
X402_FACILITATOR_URL=https://facilitator.payai.network
```

## Next Steps

1. **Test on Devnet** - Get comfortable with free SOL
2. **Understand payments** - Read about x402 protocol (https://x402.org)
3. **Add capabilities** - Build domain-specific tasks
4. **Test trading** - Run example-trading-swarm.ts
5. **Deploy** - Move to Solana mainnet with real USDC

## Architecture at a Glance

```
┌──────────────────────────────────────┐
│         AGENT SWARM LAYER            │
│  ┌──────────┬───────────┬──────────┐ │
│  │ Analyst  │ Trader    │ Risk Mgr │ │
│  └──────────┴───────────┴──────────┘ │
└──────────────────────────────────────┘
           ↓ x402 Payments
┌──────────────────────────────────────┐
│    SOLANA BLOCKCHAIN (Devnet)        │
│  Agent Wallets → USDC Transfers     │
│  Settlement in <1 second             │
└──────────────────────────────────────┘
```

## Important: Production Checklist

- [ ] Use hardware wallet or secure key storage
- [ ] Fund agents with real USDC
- [ ] Add monitoring/logging
- [ ] Implement rate limiting
- [ ] Add transaction reversal logic
- [ ] Test thoroughly on devnet first
- [ ] Set up alerting for failures
- [ ] Document agent decision logic
- [ ] Regular security audits
- [ ] Maintain agent balances

## Real-World Example: Arbitrage Swarm

```typescript
// 3 agents coordinating on arbitrage

// Agent 1: Monitor DEXs
await agent1.executeCapability("scan_dex_prices", "BTC,ETH,SOL");

// Agent 1 pays Agent 2 for execution
await agent1.payAgent(agent2.getId(), 0.01, "Found 2% arbitrage on ETH");

// Agent 2: Execute arbitrage
await agent2.executeCapability("execute_triangular_arbitrage", {
  buyOn: "Raydium",
  sellOn: "Orca",
  token: "ETH",
  amount: 10
});

// Agent 3: Rebalance portfolio
await agent3.executeCapability("rebalance_portfolio", "...result from agent 2");

// Profits flow back through agent wallets
```

## Resources

- 📘 [x402 Docs](https://x402.org)
- 📘 [Solana Docs](https://docs.solana.com)
- 📘 [Anthropic Claude](https://docs.anthropic.com)
- 🔗 [PayAI Facilitator](https://facilitator.payai.network)
- 🔗 [Jupiter Aggregator](https://jup.ag)
- 🔗 [Solana RPC Providers](https://docs.solana.com/getstarted/public)

---

## Support

- **GitHub Issues**: https://github.com/coinbase/x402/issues
- **Solana Discord**: https://discord.gg/solana
- **Anthropic Support**: https://support.anthropic.com

**Ready? Run `npm run dev` and watch autonomous agents trade!** 🚀
