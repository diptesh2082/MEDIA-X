#!/bin/bash

echo "=== Running Media-X Frontend Tests ==="
echo ""

cd /mnt/e/NewProjects/MEDIA-X/frontend

echo "1. Testing Basic Tests..."
npx vitest run src/test/basic.test.ts --reporter=verbose --run

echo ""
echo "2. Testing Simple Tests..."
npx vitest run src/test/simple.test.ts --reporter=verbose --run

echo ""
echo "3. Testing Globals Tests..."
npx vitest run src/test/globals.test.js --reporter=verbose --run

echo ""
echo "4. Testing LoginPage Tests..."
npx vitest run src/test/LoginPage.test.tsx --reporter=verbose --run

echo ""
echo "5. Testing Store Tests..."
npx vitest run src/test/store.test.ts --reporter=verbose --run

echo ""
echo "6. Testing API Tests..."
npx vitest run src/test/api.test.ts --reporter=verbose --run

echo ""
echo "=== All Tests Complete ==="
