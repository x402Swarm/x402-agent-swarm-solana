# X402 Agent Swarm for Solana - Complete Setup Guide

## What You're Building

An autonomous multi-agent system where AI agents:
- Operate independently with their own Solana wallets
- Pay each other for services using x402 HTTP 402 protocol
- Make decisions and execute trades on the Solana blockchain
- Coordinate in real-time with USDC micropayments
- Settle payments instantly with <1 second finality

## Quick Start (5 minutes)

### 1. Prerequisites

```bash
# Make sure you have Node.js 18+
node --version

# Create a new project directory
mkdir x402-swarm && cd x402-swarm
```

### 2. Initialize Project

```bash
npm init -y
npm install -D typescript ts-node @types/node

# Install dependencies
npm install \
  @anthropic-ai/sdk \
  @solana/web3.js \
  @solana/spl-token \
  axios \
  dotenv
```

### 3. Configure Environment

Create `.env` file:

```env
# Anthropic API
ANTHROPIC_API_KEY=your_anthropic_key_here

# Solana RPC (Devnet for testing, Mainnet for production)
SOLANA_RPC_URL=https://api.devnet.solana.com

# x402 Facilitator (PayAI supports Solana)
X402_FACILITATOR_URL=https://facilitator.payai.network

# Agent Wallet Keys (Generate new keypairs or use existing)
# In production, use hardware wallets or AWS Secrets Manager
AGENT_1_PRIVATE_KEY=your_base58_key
AGENT_2_PRIVATE_KEY=your_base58_key
AGENT_3_PRIVATE_KEY=your_base58_key
```

### 4. Generate Solana Keypairs

```bash
# Generate keypair for each agent
solana-keygen new --outfile agent1.json
solana-keygen new --outfile agent2.json
solana-keygen new --outfile agent3.json

# Fund them with devnet SOL (free)
solana airdrop 2 $(solana-keygen pubkey agent1.json) --url devnet
solana airdrop 2 $(solana-keygen pubkey agent2.json) --url devnet
solana airdrop 2 $(solana-keygen pubkey agent3.json) --url devnet
```

### 5. Run the Swarm

```bash
# Copy the TypeScript file
cp x402-agent-swarm-solana.ts ./src/

# Run
npx ts-node src/x402-agent-swarm-solana.ts
```

## How It Works

### Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    AGENT SWARM LAYER                    │
├──────────────┬──────────────────────┬──────────────────┤
│   Market     │   Autonomous         │   Data           │
│   Analyst    │   Trader             │   Collector      │
│   (Claude)   │   (Claude)           │   (Claude)       │
└──────┬───────┴──────────┬───────────┴─────────┬────────┘
       │                  │                     │
       │        x402 Payment Protocol           │
       │  (HTTP 402 over Solana RPC)            │
       │                  │                     │
┌──────▼──────────────────▼─────────────────────▼────────┐
│           SOLANA BLOCKCHAIN (Devnet/Mainnet)           │
│                                                         │
│  Agent Wallets ──► USDC Transfers ──► Settlement      │
│  <1 second finality | Zero protocol fees              │
└─────────────────────────────────────────────────────────┘
```

### Data Flow

1. **Task Assignment**: Swarm orchestrator assigns task to suitable agent
2. **Decision Making**: Agent uses Claude to analyze context and decide action
3. **Capability Execution**: Agent executes capability (costs USDC)
4. **Inter-agent Payment**: If needed, agent pays another agent for data/service
5. **Settlement**: x402 facilitator handles Solana transaction verification & settlement

### Payment Flow (x402 Protocol)

```
Agent A                  x402 Facilitator              Agent B
   │                            │                        │
   ├─ Creates Payment Request ──►│                        │
   │  (HTTP 402 response)        │                        │
   │                             │                        │
   ├─ Signs Payment Payload ─────►│                        │
   │  (With Solana keypair)       │                        │
   │                             │                        │
   │                         Verifies ──────────────►   Receives
   │                         Signature                 USDC
   │                             │                        │
   ◄─ Confirms Settlement ────────┤                        │
```

## Agent Capabilities

Each agent has specialized capabilities they can execute for a cost:

### Market Analyst Agent
- `analyze_trends` (0.01 USDC): Analyze market patterns
- `risk_assessment` (0.005 USDC): Assess trade risks

### Autonomous Trader Agent
- `execute_trade` (0.02 USDC): Execute trades
- `monitor_positions` (0.005 USDC): Monitor open positions

### Data Collector Agent
- `collect_market_data` (0.008 USDC): Fetch real-time market data
- `fetch_indicators` (0.005 USDC): Get technical indicators

## Deploying to Production

### 1. Use Production Solana (Mainnet)

```env
SOLANA_RPC_URL=https://api.mainnet-beta.solana.com
```

### 2. Secure Wallet Management

**Option A: Hardware Wallet (Recommended)**
```typescript
import * as fs from 'fs';

// Load from secure file (use OS permissions to restrict access)
const keypair = Keypair.fromSecretKey(
  Buffer.from(JSON.parse(fs.readFileSync('/secure/wallet.json', 'utf-8')))
);
```

**Option B: AWS Secrets Manager**
```typescript
import * as AWS from 'aws-sdk';

const secretsManager = new AWS.SecretsManager();
const secret = await secretsManager.getSecretValue({
  SecretId: 'agent-wallet-keys'
}).promise();
```

### 3. Fund Agents

Get USDC on Solana:
```bash
# Option 1: Bridge from Ethereum/other chains
# Use Wormhole Bridge: https://wormhole.com/bridge/

# Option 2: Mint testnet USDC
# Use Orca or Raydium for swaps

# Check balance
solana token accounts --owner $(solana-keygen pubkey agent1.json) --url mainnet
```

### 4. Set Up Monitoring

```typescript
import * as winston from 'winston';

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.json(),
  transports: [
    new winston.transports.File({ filename: 'error.log', level: 'error' }),
    new winston.transports.File({ filename: 'combined.log' }),
  ]
});

// Log all agent actions, payments, and errors
```

### 5. Deploy to Cloud

```bash
# Option 1: Vercel
vercel deploy

# Option 2: Railway
railway deploy

# Option 3: Docker + AWS ECS
docker build -t x402-swarm .
aws ecs run-task --cluster my-cluster --task-definition x402-swarm
```

## Extending the Framework

### Add New Agent Capability

```typescript
const newCapability: AgentCapability = {
  name: "liquidate_position",
  description: "Liquidate losing positions to minimize losses",
  costUSDC: 0.03,
  handler: async (input: string) => {
    // Your logic here
    return "Position liquidated at break-even";
  }
};

agent.capabilities.push(newCapability);
```

### Add New Agent Type

```typescript
const portfolioManagerAgent = new X402Agent({
  id: "portfolio-manager-1",
  name: "Portfolio Manager",
  role: "Portfolio Optimization & Risk Management",
  walletAddress: "YOUR_WALLET_ADDRESS",
  capabilities: [
    // Define capabilities
  ],
  model: "claude-3-5-sonnet-20241022"
}, paymentManager, client);

swarm.addAgent(portfolioManagerAgent);
```

### Integrate with External APIs

```typescript
// Add real market data
const collectMarketDataCapability: AgentCapability = {
  name: "collect_market_data",
  description: "Fetch real-time market data from Chainlink Oracle",
  costUSDC: 0.01,
  handler: async (input: string) => {
    // Connect to Chainlink or other oracle
    const response = await axios.get(`https://api.coingecko.com/api/v3/simple/price`, {
      params: { ids: input, vs_currencies: 'usd' }
    });
    return JSON.stringify(response.data);
  }
};
```

## Testing Locally

```bash
# Test with Devnet (free SOL airdrops)
npx ts-node src/x402-agent-swarm-solana.ts

# With logging
DEBUG=* npx ts-node src/x402-agent-swarm-solana.ts

# With specific duration (ms)
SWARM_DURATION=30000 npx ts-node src/x402-agent-swarm-solana.ts
```

## Troubleshooting

### "Insufficient balance for payment"
- Check wallet balance: `solana balance WALLET_ADDRESS --url devnet`
- Request airdrop: `solana airdrop 2 WALLET_ADDRESS --url devnet`

### "x402 facilitator unreachable"
- Check internet connection
- Verify facilitator URL is correct
- Try PayAI facilitator: `https://facilitator.payai.network`

### "Anthropic API key invalid"
- Get key from: https://console.anthropic.com
- Check `.env` file has correct key
- Ensure no extra spaces or newlines

### "Solana RPC connection failed"
- Try different RPC: https://api.devnet.solana.com
- Check RPC is responsive: `curl https://api.devnet.solana.com -X POST -d '{}'`

## Key Concepts

### Why x402?
- **HTTP-native**: Uses standard HTTP 402 status code
- **Micropayments**: Can pay $0.001 per transaction with zero gas
- **No accounts**: Agents don't need signup, KYC, or email verification
- **Instant settlement**: <1 second payment finality on Solana
- **Chain-agnostic**: Works across multiple blockchains

### Why Solana?
- **Speed**: 400ms block time, ~600k TPS capacity
- **Cost**: $0.00001-0.0001 per transaction
- **Scalability**: Handles high-frequency agent transactions
- **Developer friendly**: Excellent tooling and documentation
- **Active ecosystem**: Growing agent and AI project adoption

### How Agents Coordinate
- **Task assignment**: Orchestrator routes tasks to suitable agents
- **Payment incentives**: Agents pay each other for valuable data/services
- **Autonomous decisions**: Claude decides actions based on context
- **Emergent behavior**: Complex behaviors emerge from simple rules

## Real-World Use Cases

### 1. **Autonomous Trading Swarm**
- Data collectors fetch market feeds
- Analysts process data and generate signals
- Traders execute positions
- All agents pay each other for services

### 2. **DeFi Arbitrage Bot Network**
- Monitor multiple DEXs simultaneously
- Calculate arbitrage opportunities
- Execute cross-chain swaps
- Distribute profits to participating agents

### 3. **Liquidation Bot Network**
- Monitor lending protocols
- Identify liquidation opportunities
- Coordinate execution to avoid overlap
- Split liquidation profits between bots

### 4. **Content Generation Marketplace**
- Content requests post as 402-protected endpoints
- Writer agents bid for jobs
- Editors pay for revisions
- Publishers pay for final content
- All payments instant and trustless

## Performance & Scaling

### Current Bottlenecks
- Claude API rate limits (100 RPM for Claude 3.5 Sonnet)
- Solana RPC rate limits
- Network latency for payment settlement

### Optimization Strategies
1. **Batch operations**: Group small transactions
2. **Local execution**: Cache frequently needed decisions
3. **Model switching**: Use Claude Haiku for simple decisions
4. **Payment aggregation**: Settle multiple transactions in one

## Next Steps

1. **Test on Devnet**: Get comfortable with the framework
2. **Build custom agents**: Implement domain-specific logic
3. **Add real data sources**: Connect to market data APIs
4. **Deploy to production**: Use mainnet with funded wallets
5. **Join ecosystem**: Contribute improvements back to x402

## Resources

- **x402 Protocol**: https://x402.org
- **Solana Docs**: https://docs.solana.com
- **PayAI Facilitator**: https://facilitator.payai.network
- **Anthropic Docs**: https://docs.anthropic.com
- **GitHub**: https://github.com/coinbase/x402

## Support

- Join Solana Discord: https://discord.gg/solana
- x402 GitHub Issues: https://github.com/coinbase/x402/issues
- Anthropic Support: https://support.anthropic.com

---

**Built with ❤️ using x402, Solana, and Claude**
