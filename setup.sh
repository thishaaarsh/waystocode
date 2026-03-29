#!/usr/bin/env bash
# WaysToCode__ – One-shot install & run script
# Run with: bash setup.sh

set -e
echo "🚀 WaysToCode__ Setup"

# Detect node/npm
if ! command -v npm &>/dev/null; then
  echo "❌ npm not found. Please install Node.js from https://nodejs.org and re-run this script."
  exit 1
fi

echo "✅ Node $(node --version) / npm $(npm --version) detected"

# Server
echo "📦 Installing server dependencies..."
cd server && npm install && cd ..

# Client
echo "📦 Installing client dependencies..."
cd client && npm install && cd ..

# Copy .env if not already there
if [ ! -f server/.env ]; then
  cp server/.env.example server/.env
  echo "📝 Created server/.env from .env.example"
  echo "   ⚠️  Open server/.env and fill in MONGO_URI and GEMINI_API_KEY before starting!"
fi

echo ""
echo "✅ All done! Next steps:"
echo "   1. Edit server/.env and set MONGO_URI + GEMINI_API_KEY"
echo "   2. In one terminal: cd server && npm run dev"
echo "   3. In another:      cd client && npm run dev"
echo "   4. Open http://localhost:5173"
