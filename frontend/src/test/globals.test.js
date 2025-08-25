// Basic test without imports to verify vitest setup
const { describe, it, expect } = globalThis;

describe('Basic Vitest Setup Test', () => {
  it('should run basic assertion', () => {
    expect(2 + 2).toBe(4);
  });

  it('should handle strings', () => {
    expect('hello world').toContain('world');
  });

  it('should work with arrays', () => {
    const arr = [1, 2, 3];
    expect(arr.length).toBe(3);
  });
});
