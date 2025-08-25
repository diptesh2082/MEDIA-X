/// <reference types="vite/client" />
/// <reference types="vitest/globals" />

declare module 'vitest' {
  interface TestingLibraryMatchers<R = unknown, T = unknown> {
    toBeInTheDocument(): R
    toHaveClass(className: string): R
    toHaveAttribute(attr: string, value?: string): R
    toHaveValue(value: string | string[] | number): R
    toBeVisible(): R
    toBeDisabled(): R
    toBeEnabled(): R
    toHaveLength(length: number): R
    toContain(item: any): R
    toHaveProperty(property: string, value?: any): R
  }
}

declare global {
  namespace Vi {
    interface Assertion extends TestingLibraryMatchers {}
    interface AsymmetricMatchersContaining extends TestingLibraryMatchers {}
  }
}
