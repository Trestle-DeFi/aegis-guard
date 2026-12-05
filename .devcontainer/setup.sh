#!/bin/bash
set -e

echo "🚀 Setting up Aegis Guard development environment..."

# Go is pre-installed in Dockerfile
echo "✅ Go version:"
go version

# Install gnodev from source
echo "📦 Installing gnodev..."
cd /tmp
git clone --depth 1 https://github.com/gnolang/gno.git
cd gno/contribs/gnodev
go mod tidy
go build -o gnodev .
sudo mv gnodev /usr/local/bin/gnodev
cd /tmp && rm -rf gno

# Verify gnodev
echo "✅ gnodev version:"
gnodev version

# Install UI dependencies
echo "📦 Installing UI dependencies..."
cd /workspaces/aegis-guard/ui
npm install

# Install shield dependencies
echo "📦 Installing shield dependencies..."
cd /workspaces/aegis-guard/shield
npm install

echo ""
echo "🎉 Setup complete! You can now run:"
echo "  gnodev local -extra-root /workspaces/aegis-guard  # Start local dev node"
echo "  cd ui && npm run dev                              # Start UI dev server"
echo "  cd shield && npm run build                        # Build shield middleware"
echo ""
echo "📚 Quick test:"
echo "  cd /workspaces/aegis-guard/gno/r/aegis"
echo "  gnodev test . -extra-root /workspaces/aegis-guard"