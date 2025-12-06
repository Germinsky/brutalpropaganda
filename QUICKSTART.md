# 💀 BRUTAL PROPAGANDA - Quick Start Guide

## 🚀 Installation (5 minutes)

```bash
# 1. Clone repository
git clone https://github.com/Germinsky/brutalpropaganda.git
cd brutalpropaganda

# 2. Run setup script
./setup.sh

# 3. Edit .env with your credentials
nano .env
```

## 🔑 Minimum Required Credentials

```bash
# WordPress (REQUIRED)
WORDPRESS_URL=https://digitalprophets.blog
WORDPRESS_USERNAME=your_username
WORDPRESS_APP_PASSWORD=xxxx xxxx xxxx xxxx

# OpenAI (REQUIRED)
OPENAI_API_KEY=sk-proj-xxxxx

# Image Generation (REQUIRED - pick one)
NANO_BANANA_API_KEY=xxxxx
# OR
STABILITY_API_KEY=xxxxx
# OR
REPLICATE_API_KEY=xxxxx

# NFT Minting (REQUIRED)
THIRDWEB_SECRET_KEY=xxxxx
THIRDWEB_CLIENT_ID=xxxxx
NFT_CONTRACT_ADDRESS=0x...
WALLET_PRIVATE_KEY=0x...
BASE_RPC_URL=https://base-mainnet.g.alchemy.com/v2/YOUR_KEY

# Discord Logging (OPTIONAL but recommended)
DISCORD_WEBHOOK_URL=https://discord.com/api/webhooks/xxxxx

# Twitter (OPTIONAL)
TWITTER_BEARER_TOKEN=xxxxx
```

## 📝 WordPress Setup

### Option 1: Application Passwords (Easiest)

1. Log into WordPress admin
2. Go to `Users → Profile`
3. Scroll to `Application Passwords`
4. Enter name: "Brutal Propaganda Bot"
5. Click `Add New Application Password`
6. Copy the generated password (format: `xxxx xxxx xxxx xxxx`)
7. Add to `.env`:
   ```
   WORDPRESS_APP_PASSWORD=xxxx xxxx xxxx xxxx
   ```

### Option 2: JWT Authentication

1. Install plugin: [JWT Authentication for WP REST API](https://wordpress.org/plugins/jwt-authentication-for-wp-rest-api/)
2. Configure `.htaccess` and `wp-config.php` per plugin docs
3. Get token and add to `.env`

### Create Category & Tags

In WordPress admin:
- Create category: "Brutal Propaganda"
- Create tags: endtimes, prophecy, nft, doomscroll

## 🎨 Image Generation Setup

### Option 1: Nano Banana Pro (Recommended)

```bash
# Sign up at nanobanana.pro
# Get API key from dashboard
NANO_BANANA_API_KEY=your_key
NANO_BANANA_MODEL=flux-dev
```

### Option 2: Stability AI

```bash
# Sign up at stability.ai
STABILITY_API_KEY=your_key
```

### Option 3: Replicate

```bash
# Sign up at replicate.com
REPLICATE_API_KEY=your_key
```

## 💎 NFT Minting Setup (Thirdweb)

### 1. Create Thirdweb Account
- Go to [thirdweb.com](https://thirdweb.com)
- Create account
- Get API credentials from dashboard

### 2. Deploy ERC-1155 Contract on Base

```bash
# Option A: Deploy via Thirdweb Dashboard
1. Go to thirdweb.com/dashboard
2. Click "Deploy Contract"
3. Select "ERC-1155" (Edition)
4. Choose "Base" network
5. Configure:
   - Name: "Brutal Propaganda"
   - Symbol: "BRUTAL"
   - Primary Sale Recipient: Your wallet
   - Royalty: 10%
6. Deploy (costs ~$5 in gas)
7. Copy contract address

# Option B: Deploy via CLI
npx thirdweb deploy
```

### 3. Configure .env

```bash
THIRDWEB_SECRET_KEY=your_secret_key
THIRDWEB_CLIENT_ID=your_client_id
NFT_CONTRACT_ADDRESS=0xYourContractAddress
WALLET_PRIVATE_KEY=0xYourPrivateKey
BASE_RPC_URL=https://base-mainnet.g.alchemy.com/v2/YOUR_ALCHEMY_KEY
```

⚠️ **SECURITY**: Use a dedicated wallet for automation. Fund with ~0.05 ETH on Base for gas.

## 🧪 Testing Components

```bash
# Test scraper (no API calls)
node src/scraper.js

# Test AI generation (uses OpenAI credits ~$0.15)
node src/generator.js

# Test image generation (uses image API credits ~$0.10)
node src/imageGenerator.js

# Test WordPress publishing (creates real post!)
node src/publisher.js

# Test NFT minting (costs gas!)
node src/minter.js

# Test Twitter posting
node src/twitter.js
```

## ▶️ Running

### Manual Run (Test Full Pipeline)

```bash
# Run once immediately
npm start -- --now

# Or set environment variable
RUN_NOW=true npm start
```

### Automated Cron (Production)

```bash
# Start daemon (runs daily at 06:00 UTC)
npm start

# Keep running in background
nohup npm start > logs/daemon.log 2>&1 &

# Or use systemd (see Production Deployment below)
```

### Docker Deployment

```bash
# Build and run
docker-compose up -d

# View logs
docker-compose logs -f

# Stop
docker-compose down
```

## 📅 Cron Schedule

Default: `0 6 * * *` (06:00 UTC daily)

Change in `.env`:
```bash
CRON_SCHEDULE=0 6 * * *
# Minute Hour Day Month Weekday

# Examples:
# 0 12 * * * = Noon UTC daily
# 0 */6 * * * = Every 6 hours
# 0 8 * * 1 = 8 AM UTC every Monday
```

## 🔍 Monitoring

### Discord Notifications

Success message:
```
✅ BRUTAL PROPAGANDA SUCCESS – December 6, 2025

📝 Post: https://digitalprophets.blog/brutal-propaganda-dec-6-2025
🖼️ Image: brutal-propaganda-1701849600-optimized.jpg
💎 NFT: https://opensea.io/assets/base/0x.../42
🐦 Tweet: https://twitter.com/digitalprophets/status/xxx
⏱️ Duration: 47.23s

The prophecy is complete. 💀
```

### Logs

```bash
# View latest log
tail -f logs/brutalpropaganda-$(date +%Y-%m-%d).log

# View all logs
ls -lh logs/

# Search for errors
grep -i error logs/*.log
```

## 🚨 Troubleshooting

### Scraper Fails

```bash
# Increase timeout
SCRAPE_TIMEOUT_MS=60000

# Disable headless to see browser
HEADLESS=false

# Check if site structure changed
node src/scraper.js
```

### WordPress 401/403 Error

```bash
# Test authentication
curl -u username:password https://digitalprophets.blog/wp-json/wp/v2/posts

# Check Application Password format (must include spaces)
WORDPRESS_APP_PASSWORD=xxxx xxxx xxxx xxxx

# Verify REST API enabled
curl https://digitalprophets.blog/wp-json/wp/v2
```

### OpenAI Errors

```bash
# Check API key
echo $OPENAI_API_KEY

# Check quota/billing at platform.openai.com

# Try different model
OPENAI_MODEL=gpt-4-turbo
```

### NFT Minting Fails

```bash
# Check wallet balance on Base
# Need ~0.01-0.05 ETH for gas

# Verify contract address
# Must be ERC-1155 (Edition) contract

# Check Thirdweb dashboard for errors
```

### Image Generation Fails

```bash
# Check API key validity
# Check credit balance

# Fallback: System creates placeholder
# Real image still needed for production
```

## 💰 Estimated Costs

Per execution:
- OpenAI GPT-4o: $0.10-0.20
- Image generation: $0.05-0.15
- Base NFT gas: $0.50-2.00
- Twitter API: Free
- **Total: ~$0.65-2.35 per day**

Monthly (~$20-70)

## 🔐 Security Best Practices

1. **Never commit .env file**
2. **Use dedicated wallet with limited funds**
3. **Rotate API keys periodically**
4. **Enable 2FA on all services**
5. **Monitor Discord for anomalies**
6. **Review logs weekly**
7. **Test in dev environment first**

## 🎯 Production Deployment

### Option 1: VPS (DigitalOcean/Linode)

```bash
# Install Node 20
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install nodejs -y

# Clone and setup
git clone https://github.com/Germinsky/brutalpropaganda.git
cd brutalpropaganda
npm install
cp .env.example .env
# Edit .env

# Create systemd service
sudo nano /etc/systemd/system/brutalpropaganda.service
```

```ini
[Unit]
Description=Brutal Propaganda Automation
After=network.target

[Service]
Type=simple
User=digitalprophets
WorkingDirectory=/home/digitalprophets/brutalpropaganda
ExecStart=/usr/bin/node src/index.js
Restart=always
RestartSec=10
StandardOutput=append:/home/digitalprophets/brutalpropaganda/logs/systemd.log
StandardError=append:/home/digitalprophets/brutalpropaganda/logs/systemd-error.log

[Install]
WantedBy=multi-user.target
```

```bash
# Enable and start
sudo systemctl enable brutalpropaganda
sudo systemctl start brutalpropaganda
sudo systemctl status brutalpropaganda

# View logs
sudo journalctl -u brutalpropaganda -f
```

### Option 2: Vercel Cron (Free Tier)

Already configured in `vercel.json`. Deploy:

```bash
npm install -g vercel
vercel login
vercel
# Follow prompts
```

### Option 3: Docker + Portainer

```bash
# Install Docker
curl -fsSL https://get.docker.com | sh

# Run with Docker Compose
docker-compose up -d

# Monitor via Portainer
docker volume create portainer_data
docker run -d -p 9000:9000 --name=portainer --restart=always \
  -v /var/run/docker.sock:/var/run/docker.sock \
  -v portainer_data:/data portainer/portainer-ce
```

## 📊 Success Metrics

Track in Discord notifications:
- ✅ Uptime: 99%+ execution success rate
- ⏱️ Duration: <60 seconds per run
- 📝 Posts: 365/year
- 💎 NFTs: 365/year minted
- 🐦 Tweets: 365/year automated

## 🆘 Support

- Issues: [GitHub Issues](https://github.com/Germinsky/brutalpropaganda/issues)
- Email: prophet@digitalprophets.blog
- Discord: (add your server)

## 🔮 Next Steps

1. ✅ Complete setup
2. ✅ Test all components individually
3. ✅ Run one full test execution
4. ✅ Verify WordPress post published
5. ✅ Check NFT minted on OpenSea
6. ✅ Confirm Discord notifications
7. ✅ Deploy to production
8. ✅ Monitor first week daily
9. ✅ Enjoy automated apocalypse

**The prophecy begins now. 💀**
