#!/bin/bash

echo "🔧 Fixing Worklets version mismatch..."
echo ""

# Step 1: Clean everything
echo "1️⃣  Cleaning build artifacts..."
rm -rf ios/build
rm -rf ios/DerivedData
rm -rf ~/Library/Developer/Xcode/DerivedData/ExpTracker*

# Step 2: Reinstall pods
echo "2️⃣  Reinstalling pods..."
cd ios
rm -rf Pods Podfile.lock
pod install
cd ..

# Step 3: Clear Metro cache
echo "3️⃣  Clearing Metro cache..."
rm -rf .expo
rm -rf node_modules/.cache

# Step 4: Instructions
echo ""
echo "✅ Cleanup complete!"
echo ""
echo "📱 NEXT STEPS (CRITICAL):"
echo ""
echo "1. DELETE the app from your iOS Simulator/Device:"
echo "   - Long press the app icon → Delete App"
echo ""
echo "2. Rebuild the app:"
echo "   npx expo run:ios"
echo ""
echo "   OR if using Expo Go, restart Metro:"
echo "   pnpm start --clear"
echo ""
echo "⚠️  The error will persist until you DELETE and REBUILD the app!"
echo "   Just reinstalling pods is NOT enough - the binary must be recompiled."



