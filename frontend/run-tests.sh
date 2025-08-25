#!/bin/bash

echo "=== MEDIA-X Frontend Test Suite ==="
echo ""

cd /mnt/e/NewProjects/MEDIA-X/frontend

echo "1. Checking Node.js version..."
node --version

echo ""
echo "2. Checking NPM version..."
npm --version

echo ""
echo "3. Checking if vitest is installed..."
npx vitest --version

echo ""
echo "4. Listing test files..."
find src/test -name "*.test.*" -type f

echo ""
echo "5. Running tests..."
npx vitest run --reporter=verbose

echo ""
echo "6. Generating coverage report..."
npx vitest run --coverage

echo ""
echo "=== Test Results Complete ==="
