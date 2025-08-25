#!/bin/bash
cd /mnt/e/NewProjects/MEDIA-X/frontend

echo "Installing testing dependencies..."

# Install testing dependencies
npm install --save-dev \
  @testing-library/jest-dom@^6.6.3 \
  @testing-library/react@^16.1.0 \
  @testing-library/user-event@^14.5.2 \
  @vitest/coverage-v8@^2.1.8 \
  @vitest/ui@^2.1.8 \
  jsdom@^25.0.1 \
  vitest@^2.1.8

echo "Testing dependencies installed!"
echo "Running a test to verify setup..."

# Try running the basic test
npm test
