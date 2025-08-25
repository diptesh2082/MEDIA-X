
describe('Basic tests', () => {
  it('should perform basic arithmetic', () => {
    expect(2 + 2).toBe(4)
    expect(3 * 4).toBe(12)
  })

  it('should handle arrays', () => {
    const arr = [1, 2, 3]
    expect(arr).toHaveLength(3)
    expect(arr[0]).toBe(1)
  })

  it('should handle objects', () => {
    const obj = { name: 'test', value: 42 }
    expect(obj.name).toBe('test')
    expect(obj.value).toBe(42)
  })
})
