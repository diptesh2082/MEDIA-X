#!/bin/bash

echo "=== MEDIA-X Frontend Test Status Check ==="
echo ""

cd /mnt/e/NewProjects/MEDIA-X/frontend

echo "Running all tests with basic reporter..."
npx vitest run --reporter=basic --run

echo ""
echo "=== Test Summary Complete ==="
