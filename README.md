# 💀 BRUTAL PROPAGANDA

**Fully automated daily WordPress + NFT apocalypse flywheel for digitalprophets.blog**

A production-ready Node.js automation system that:
1. Scrapes screaming headlines (stealth mode)
2. Generates unhinged prophetic blog posts via AI
3. Creates dystopian 8K artwork
4. Publishes to WordPress automatically
5. Mints 1/1 NFTs on Base
6. Tweets the apocalypse

---

## 🚀 Features

- **Headless Stealth Scraping**: Puppeteer + stealth plugins with rotating user agents
- **AI-Powered Content**: GPT-4o or Grok-4 generates 600-900 word apocalyptic posts
- **Auto Image Generation**: Nano Banana Pro / Stability / Flux surreal artwork
- **WordPress Integration**: REST API auto-publishing with featured images
- **NFT Minting**: Thirdweb SDK on Base with 10% royalties
- **Twitter Automation**: Auto-tweet with NFT links
- **Discord Logging**: Success/failure notifications
- **Cron Scheduling**: Runs daily at 06:00 UTC
- **Production Ready**: Error handling, retries, logging, environment config

---

## 📦 Installation

```bash
# Clone repository
git clone https://github.com/Germinsky/brutalpropaganda.git
cd brutalpropaganda

# Install dependencies
npm install

# Configure environment
cp .env.example .env
# Edit .env with your credentials
```

---

## ⚙️ Configuration

### WordPress Setup

1. Install **Application Passwords** (built-in WordPress 5.6+)
2. Generate password: `Users → Profile → Application Passwords`
3. Add to `.env`:
   ```
   WORDPRESS_URL=https://digitalprophets.blog
   WORDPRESS_USERNAME=admin
   WORDPRESS_APP_PASSWORD=xxxx xxxx xxxx xxxx
   ```

Alternative: JWT Authentication plugin

### OpenAI Setup

```bash
OPENAI_API_KEY=sk-proj-xxxxxxxxxxxxx
OPENAI_MODEL=gpt-4o
```

### Nano Banana Pro (Image Generation)

```bash
NANO_BANANA_API_KEY=your_api_key
NANO_BANANA_MODEL=flux-dev
```

### Thirdweb (NFT Minting)

1. Create project at [thirdweb.com](https://thirdweb.com)
2. Deploy ERC-1155 contract on Base
3. Add credentials:
   ```bash
   THIRDWEB_SECRET_KEY=xxxxx
   NFT_CONTRACT_ADDRESS=0x...
   WALLET_PRIVATE_KEY=0x...
   ```

### Twitter API

Apply for Twitter Developer account and generate v2 credentials.

### Discord Webhooks

Create webhook in Discord server settings for logging.

---

## 🎯 Usage

### Manual Execution

```bash
# Run full pipeline once
npm start

# Test individual components
npm run scrape      # Test scraper only
npm run generate    # Test AI generation
npm run publish     # Test WordPress publishing
npm run mint        # Test NFT minting
```

### Automated Cron (Production)

**Option 1: Node Cron (built-in)**
```bash
# Runs daily at 06:00 UTC automatically
npm start
```

**Option 2: System Cron**
```bash
crontab -e
# Add:
0 6 * * * cd /home/digitalprophets/brutalpropaganda && /usr/bin/node src/index.js >> logs/cron.log 2>&1
```

**Option 3: Vercel Cron**
Deploy to Vercel with `vercel.json`:
```json
{
  "crons": [{
    "path": "/api/brutalpropaganda",
    "schedule": "0 6 * * *"
  }]
}
```

**Option 4: Docker + Systemd**
```bash
docker build -t brutal-propaganda .
docker run -d --name brutal-propaganda --restart always brutal-propaganda
```

---

## 📁 Project Structure

```
brutalpropaganda/
├── src/
│   ├── index.js           # Main orchestrator
│   ├── scraper.js         # Headless scraping engine
│   ├── generator.js       # AI content generation
│   ├── imageGenerator.js  # Artwork creation
│   ├── publisher.js       # WordPress REST API
│   ├── minter.js          # NFT minting (Thirdweb)
│   ├── twitter.js         # Twitter posting
│   ├── logger.js          # Discord + file logging
│   └── utils.js           # Helpers & utilities
├── config/
│   └── prompts.js         # AI system prompts
├── logs/                  # Execution logs
├── temp/                  # Temporary files
├── package.json
├── .env.example
└── README.md
```

---

## 🔧 WordPress Plugin Requirements

**Required:**
- Application Passwords (built-in)

**Recommended:**
- Advanced Custom Fields (for NFT metadata)
- REST API enabled (default in modern WordPress)

**Configuration:**
```bash
# In WordPress Settings → General
# Enable REST API
# Create "Brutal Propaganda" category
# Create tags: endtimes, prophecy, nft, doomscroll
```

---

## 🛡️ Security & Stealth

- **No Source Attribution**: Never mentions Drudge or source sites
- **Stealth Mode**: Puppeteer-extra with stealth plugin
- **Rotating User Agents**: Random desktop browsers
- **Random Delays**: 1-3 second delays between requests
- **Headless Detection Evasion**: WebGL, Canvas, navigator fingerprint blocking
- **Environment Variables**: All secrets in .env (never committed)
- **Private Key Safety**: Use throwaway wallets for testing

---

## 📊 Monitoring

### Discord Notifications

Success:
```
✅ BRUTAL PROPAGANDA – December 6, 2025
📝 Published: https://digitalprophets.blog/brutal-propaganda-dec-6-2025
🖼️ Image: 8K dystopian hellscape generated
🎨 Minted: OpenSea.io/assets/base/0x.../001
🐦 Tweeted: twitter.com/digitalprophets/status/xxx
```

Failure:
```
❌ BRUTAL PROPAGANDA FAILED
Error: WordPress authentication failed
Timestamp: 2025-12-06T06:00:23Z
Retry attempt 2/3...
```

### Logs

```bash
# View logs
tail -f logs/brutalpropaganda-2025-12-06.log

# Check last run
cat logs/latest.log
```

---

## 🐛 Troubleshooting

**Scraper fails:**
- Increase timeout: `SCRAPE_TIMEOUT_MS=60000`
- Disable headless: `HEADLESS=false`
- Check site structure hasn't changed

**WordPress 403 error:**
- Verify Application Password format (spaces included)
- Test: `curl -u username:password https://digitalprophets.blog/wp-json/wp/v2/posts`

**NFT minting fails:**
- Check wallet has ETH on Base for gas
- Verify contract address is ERC-1155
- Test with smaller image (< 10MB metadata)

**AI generation fails:**
- Check API key validity
- Reduce `OPENAI_MAX_TOKENS`
- Switch to backup model

---

## 💰 Costs (Estimated Daily)

- OpenAI GPT-4o: ~$0.15 per post
- Nano Banana Pro: ~$0.10 per image
- Base NFT gas: ~$0.50-2.00 per mint
- Twitter API: Free (Basic tier)

**Total: ~$0.75-2.25 per day**

---

## 🚨 Legal Disclaimer

This software is provided for educational and automation purposes. Users are responsible for:
- Complying with terms of service of all APIs and platforms
- Respecting robots.txt and rate limits
- Not violating copyright or scraping laws
- Managing their own content and liability

**Use responsibly. The apocalypse is real.**

---

## 📜 License

MIT License - See LICENSE file

---

## 🔮 Roadmap

- [ ] Multi-source aggregation beyond single site
- [ ] Dynamic NFT traits based on sentiment analysis
- [ ] Audio generation (dystopian voiceovers)
- [ ] Video minting (AI-generated apocalypse clips)
- [ ] Farcaster/Lens protocol integration
- [ ] DAO governance for prompt evolution
- [ ] NFT staking for prophet status

---

## 🤝 Contributing

Pull requests welcome. For major changes, open an issue first.

**Built by prophets, for prophets. 💀**
