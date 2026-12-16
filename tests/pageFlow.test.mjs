import test from 'node:test'
import assert from 'node:assert/strict'
import { pageFlow, PAGE_GAP } from '../src/pageFlow.ts'

test('exact fit stays on the sheet, overflow resumes at the next top margin', () => {
  const flow = pageFlow(1123, 96)
  assert.equal(flow.place(0, 931), 0)
  assert.equal(flow.count, 1)
  assert.equal(flow.place(931, 955), 2 * 96 + PAGE_GAP)
  assert.equal(flow.count, 2)
  assert.equal(flow.place(955, 979), 0)
})

test('wrapped lines reflow when content, orientation or margins change', () => {
  function layout(lines, height, margin) {
    const flow = pageFlow(height, margin)
    let shift = 0
    for (let i = 0; i < lines; i++) {
      shift += flow.place(i * 24, i * 24 + 24)
      const y = i * 24 + shift - (flow.count - 1) * (height + PAGE_GAP)
      assert.ok(y >= 0 && y + 24 <= height - 2 * margin)
    }
    return flow.count
  }
  assert.equal(layout(77, 1123, 96), 3)
  assert.equal(layout(38, 1123, 96), 1)
  assert.equal(layout(38, 794, 96), 2)
  assert.equal(layout(38, 1123, 144), 2)
  assert.equal(layout(1000, 1123, 96), 27)
})

test('manual breaks reset the available space even on an empty sheet', () => {
  const flow = pageFlow(1123, 96)
  assert.equal(flow.advance(100), 1047)
  assert.equal(flow.advance(100), 1147)
  assert.equal(flow.place(100, 1031), 0)
  assert.equal(flow.count, 3)
  assert.equal(flow.place(1031, 1055), 216)
})

test('a large block moves intact and subsequent blocks follow it', () => {
  const flow = pageFlow(1123, 96)
  assert.equal(flow.place(890, 990), 257)
  assert.equal(flow.place(1000, 1090), 0)
  assert.equal(flow.count, 2)
})
