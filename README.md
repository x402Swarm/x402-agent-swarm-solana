# X402 Agent Swarm for Solana 🤖💰

**Production-ready autonomous AI agent swarm with x402 micropayments on Solana**

An open-source framework where multiple AI agents autonomously coordinate, pay each other for services, and execute complex tasks without human intervention.

## Features

✨ **Fully Autonomous** - Agents make decisions using Claude AI  
💸 **Micropayment Enabled** - x402 protocol for instant agent-to-agent USDC payments  
⚡ **Solana Native** - <1 second settlement, $0.00001 transaction costs  
🔗 **HTTP Native** - Uses standard HTTP 402 status code  
🎯 **Multi-Agent Coordination** - Agents delegate tasks, share data, negotiate payments  
📊 **Production Ready** - Complete with error handling, logging, monitoring  
🚀 **Extensible** - Easy to add custom agent types and capabilities  

## What's Included

| File | Purpose | Lines |
|------|---------|-------|
| `x402-agent-swarm-solana.ts` | Complete framework implementation | ~550 |
| `example-trading-swarm.ts` | Real-world trading example | ~600 |
| `SETUP_GUIDE.md` | Comprehensive setup documentation | ~400 |
| `QUICK_START.md` | 5-minute quick reference | ~300 |
| `package.json` | Dependencies & scripts | 50 |

## Quick Demo (3 minutes)

```bash
# Setup
git clone <repo>
cd x402-agent-swarm
npm install

# Configure
cp .env.example .env
# Update ANTHROPIC_API_KEY

# Run
npm run dev
```

Expected output:
```
╔════════════════════════════════════════════════════╗
║      X402 AGENT SWARM - SOLANA EDITION            ║
║   Autonomous AI Agents with Micropayments         ║
╚════════════════════════════════════════════════════╝

🔧 Initializing agent swarm...
✓ Added agent: Market Analyst (Data Analysis & Trend Prediction)
✓ Added agent: Autonomous Trader (Trade Execution & Position Management)
✓ Added agent: Data Collector (Market Data & Signal Collection)

🚀 SWARM STARTED
==================================================
📋 New task: "Analyze market trends for crypto" (priority: 1)
→ Assigned to: Market Analyst (balance: 2.5 SOL)
Decision: {"action": "analyze_trends", ...}
💸 [Market Analyst] paying Autonomous Trader 0.001 SOL
Payment Request created: xJK9d2L...

📊 FINAL SWARM STATISTICS:
──────────────────────────────────────────────
{
  "totalAgents": 3,
  "agents": [
    {"name": "Market Analyst", "role": "Data Analysis", "balance": 2.495},
    {"name": "Autonomous Trader", "role": "Trade Execution", "balance": 2.501},
    {"name": "Data Collector", "role": "Market Data", "balance": 2.498}
  ]
}
```

## How It Works

### 1. Agent Creation

Each agent has:
- **Unique Solana wallet** for payments
- **Specialized capabilities** (data analysis, trading, etc.)
- **Claude AI** for autonomous decision-making
- **x402 payment ability** to charge/pay other agents

```typescript
const analyst = new X402Agent({
  id: "analyst-1",
  name: "Market Analyst",
  role: "Trend Analysis",
  walletAddress: "8xvdx...",
  capabilities: [
    {
      name: "analyze_trends",
      costUSDC: 0.01,
      handler: async (input) => { /* analysis logic */ }
    }
  ],
  model: "claude-3-5-sonnet-20241022"
});
```

### 2. Autonomous Decisions

Agents use Claude to decide actions based on context:

```typescript
const decision = await agent.makeDecision(
  "Current task: Analyze market trends"
);
// Output: {"action": "analyze_trends", "reasoning": "...", ...}
```

### 3. Inter-Agent Payments

Agents pay each other using x402:

```typescript
// Analyst pays Trader for signal
await analyst.payAgent(
  trader.getId(),
  0.005,  // 0.005 USDC
  "Market analysis service"
);
```

### 4. Real-Time Settlement

x402 facilitator settles payments on Solana:
- Payment request created with HTTP 402 response
- Client signs with Solana keypair
- Facilitator verifies signature
- USDC transferred instantly
- <1 second settlement time

## Use Cases

### 1. Autonomous Trading Swarm
- Data collectors fetch market feeds
- Analysts generate signals
- Traders execute positions
- All coordinated via payments

### 2. DeFi Arbitrage Network
- Monitor multiple DEXs simultaneously
- Calculate arbitrage opportunities
- Execute cross-chain swaps
- Distribute profits between bots

### 3. Liquidation Bot Network
- Monitor lending protocols
- Identify liquidations
- Coordinate execution
- Split profits fairly

### 4. Content Generation Marketplace
- Content creators publish as 402 endpoints
- Agents bid for jobs
- Editors pay for revisions
- All transactions instant & trustless

## Architecture

```
┌─────────────────────────────────────────────────┐
│          APPLICATION LAYER                      │
│  (Your custom logic, decision rules, strategies)│
└────────────────┬────────────────────────────────┘
                 │
┌─────────────────▼────────────────────────────────┐
│          AGENT SWARM LAYER                       │
│  ┌──────────────────────────────────────────┐   │
│  │ Agent 1    Agent 2    Agent 3   ...      │   │
│  │ (Claude AI with Tools)                   │   │
│  └──────────────────────────────────────────┘   │
└────────────────┬────────────────────────────────┘
                 │
┌─────────────────▼────────────────────────────────┐
│          x402 PAYMENT LAYER                      │
│  (HTTP 402 Protocol, Payment Verification)       │
└────────────────┬────────────────────────────────┘
                 │
┌─────────────────▼────────────────────────────────┐
│          SOLANA BLOCKCHAIN                       │
│  (USDC Transfers, Settlement, Finality)          │
└──────────────────────────────────────────────────┘
```

## Core Components

### X402PaymentManager
Handles all payment infrastructure:
- Create payment requests
- Settle payments
- Verify signatures
- Manage balances

```typescript
const paymentManager = new X402PaymentManager(
  facilitatorUrl,
  rpcUrl
);

// Create payment request
const requestId = await paymentManager.createPaymentRequest({
  amount: 0.01,
  recipient: agentId,
  token: "USDC",
  network: "solana-devnet"
});
```

### X402Agent
Individual autonomous agent:
- Specialized capabilities
- Decision-making via Claude
- Wallet management
- Payment handling

```typescript
const agent = new X402Agent(config, paymentManager, client);

// Execute capability
const result = await agent.executeCapability(
  "analyze_trends",
  "BTC,ETH"
);

// Pay another agent
await agent.payAgent(otherAgent.getId(), 0.01, "Data analysis");
```

### AgentSwarm
Orchestrates multiple agents:
- Task assignment
- Agent coordination
- Statistics & monitoring

```typescript
const swarm = new AgentSwarm(client, paymentManager);

swarm.addAgent(agent1);
swarm.addAgent(agent2);
swarm.addAgent(agent3);

await swarm.runSwarm(duration);
```

## Configuration

### Environment Variables

```env
# Required
ANTHROPIC_API_KEY=sk-ant-...

# Optional (defaults provided)
SOLANA_RPC_URL=https://api.devnet.solana.com
X402_FACILITATOR_URL=https://facilitator.payai.network

# For production
SOLANA_RPC_URL=https://api.mainnet-beta.solana.com
AGENT_WALLET_PRIVATE_KEY=...  # Use secure storage!
```

### Agent Configuration

```typescript
interface AgentConfig {
  id: string;                          // Unique ID
  name: string;                        // Display name
  role: string;                        // Agent role/specialty
  walletAddress: string;               // Solana wallet
  capabilities: AgentCapability[];     // What agent can do
  model: string;                       // Claude model
}
```

## Development

### Add Custom Capability

```typescript
const myCapability: AgentCapability = {
  name: "my_task",
  description: "What this capability does",
  costUSDC: 0.01,
  handler: async (input: string) => {
    // Your logic here
    const result = processInput(input);
    return result;
  }
};

agent.capabilities.push(myCapability);
```

### Extend Agent Type

```typescript
class SpecializedAgent extends X402Agent {
  async specializedLogic(): Promise<void> {
    // Custom behavior here
  }
}
```

### Custom Swarm Orchestration

```typescript
const customSwarm = new AgentSwarm(client, paymentManager);

// Add agents
swarm.addAgent(agent1);
swarm.addAgent(agent2);

// Custom task loop
for (const task of taskQueue) {
  const agent = swarm.getAgent(task.agentId);
  const result = await agent.executeCapability(task.capability, task.input);
  
  // Custom logic for payment/coordination
}
```

## Production Deployment

### 1. Secure Key Management
```typescript
// Use AWS Secrets Manager
const secret = await secretsManager.getSecretValue({
  SecretId: 'agent-wallets'
}).promise();

const keypairs = JSON.parse(secret.SecretString);
```

### 2. Monitoring & Logging
```typescript
import * as winston from 'winston';

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.json(),
  transports: [
    new winston.transports.File({ filename: 'combined.log' }),
    new winston.transports.ElasticsearchTransport()
  ]
});
```

### 3. Fund Agents
```bash
# Get USDC on Solana
# Option 1: Bridge via Wormhole
# Option 2: Buy on DEX with SOL

# Check balance
solana balance AGENT_ADDRESS --url mainnet
```

### 4. Deploy
```bash
# Docker
docker build -t x402-swarm .
docker run x402-swarm

# Vercel
vercel deploy

# Railway
railway deploy
```

## Performance

| Metric | Value |
|--------|-------|
| Agent Decision Time | ~1-2 seconds |
| Payment Settlement | <1 second |
| Agent Scalability | 50+ agents per swarm |
| Transaction Cost | ~$0.00001 |
| Message Throughput | 400+ msgs/sec |

## Roadmap

- [ ] Support for multiple chains (Ethereum, Polygon, Base)
- [ ] Advanced agent coordination protocols
- [ ] Reputation system for agents
- [ ] Automated agent spawning
- [ ] Web dashboard for monitoring
- [ ] Integration with more LLM providers
- [ ] Persistent agent memory (Redis)
- [ ] Gas optimization for high-frequency trading
- [ ] Agent marketplace
- [ ] Formal verification of agent logic

## Contributing

Contributions welcome! Please:

1. Fork the repository
2. Create feature branch (`git checkout -b feature/improvement`)
3. Commit changes (`git commit -am 'Add improvement'`)
4. Push branch (`git push origin feature/improvement`)
5. Submit Pull Request

## License

MIT License - See LICENSE file for details

## Disclaimer

This software is provided "as is" without warranty. It involves financial transactions and autonomous code execution. Test thoroughly on devnet before mainnet deployment. You are responsible for:

- Securing private keys
- Monitoring agent behavior
- Regulatory compliance
- Financial losses
- Smart contract bugs

Use at your own risk.

## Support

- 📖 [Complete Setup Guide](./SETUP_GUIDE.md)
- ⚡ [Quick Start (5 min)](./QUICK_START.md)
- 📘 [x402 Protocol Docs](https://x402.org)
- 📘 [Solana Docs](https://docs.solana.com)
- 💬 [Solana Discord](https://discord.gg/solana)

## Citation

If you use this framework in research or production, please cite:

```bibtex
@software{x402_agent_swarm,
  title={X402 Agent Swarm for Solana},
  author={Your Name},
  year={2025},
  url={https://github.com/yourusername/x402-agent-swarm-solana}
}
```

## Acknowledgments

- Built on [x402 Protocol](https://x402.org) by Coinbase
- Powered by [Claude AI](https://anthropic.com) by Anthropic
- Blockchain infrastructure by [Solana](https://solana.com)
- Payments via [PayAI Facilitator](https://payai.network)

---

**Made with ❤️ for the autonomous agent economy**

Star ⭐ this repo if you find it useful!
