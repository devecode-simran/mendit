import { describe, expect, it } from 'vitest'
import { MAX_RX_BYTES, validateRxFile } from './rx'

describe('validateRxFile', () => {
  it('accepts a small jpeg', () => {
    const file = new File([new Uint8Array(12)], 'rx.jpg', { type: 'image/jpeg' })
    expect(validateRxFile(file)).toBeNull()
  })

  it('rejects a text file', () => {
    const file = new File(['hello'], 'notes.txt', { type: 'text/plain' })
    expect(validateRxFile(file)).toBe('Please upload a JPG, PNG or PDF file.')
  })

  it('rejects a PDF over 5 MB', () => {
    const file = new File([new Uint8Array(MAX_RX_BYTES + 1)], 'scan.pdf', { type: 'application/pdf' })
    expect(validateRxFile(file)).toBe('PDF must be under 5 MB.')
  })
})
