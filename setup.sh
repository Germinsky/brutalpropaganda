#!/bin/bash

# Quick setup script for Brutal Propaganda

echo "💀 BRUTAL PROPAGANDA - Setup Script"
echo "===================================="
echo ""

# Check Node.js version
NODE_VERSION=$(node -v 2>/dev/null | cut -d'v' -f2 | cut -d'.' -f1)
if [ -z "$NODE_VERSION" ] || [ "$NODE_VERSION" -lt 20 ]; then
    echo "❌ Node.js 20+ required. Please install from https://nodejs.org"
    exit 1
fi
echo "✅ Node.js $(node -v) detected"

# Check if .env exists
if [ ! -f .env ]; then
    echo ""
    echo "📝 Creating .env from template..."
    cp .env.example .env
    echo "✅ .env created - PLEASE EDIT WITH YOUR CREDENTIALS"
    echo ""
    echo "Required credentials:"
    echo "  - WordPress URL & Application Password"
    echo "  - OpenAI API Key"
    echo "  - Image generation API (Nano Banana/Stability/Replicate)"
    echo "  - Thirdweb credentials"
    echo "  - Twitter API keys (optional)"
    echo "  - Discord webhook (optional)"
    echo ""
    read -p "Press ENTER after editing .env file..."
fi

# Install dependencies
echo ""
echo "📦 Installing dependencies..."
npm install

if [ $? -ne 0 ]; then
    echo "❌ npm install failed"
    exit 1
fi
echo "✅ Dependencies installed"

# Create required directories
echo ""
echo "📁 Creating directories..."
mkdir -p logs generated-images temp
echo "✅ Directories created"

# Test basic configuration
echo ""
echo "🧪 Testing configuration..."

if [ -z "$WORDPRESS_URL" ]; then
    echo "⚠️ WORDPRESS_URL not set in .env"
fi

if [ -z "$OPENAI_API_KEY" ]; then
    echo "⚠️ OPENAI_API_KEY not set in .env"
fi

echo ""
echo "✅ Setup complete!"
echo ""
echo "Next steps:"
echo "  1. Edit .env with your credentials"
echo "  2. Test components:"
echo "     npm run scrape      # Test scraper"
echo "     npm run generate    # Test AI generation"
echo "     npm run publish     # Test WordPress"
echo "  3. Run once manually:"
echo "     npm start -- --now"
echo "  4. Deploy to production:"
echo "     npm start           # Runs on cron schedule"
echo ""
echo "💀 The apocalypse awaits..."
