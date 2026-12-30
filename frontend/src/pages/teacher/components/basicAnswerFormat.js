export function parseBasicAnswer(content) {
  const expanded = String(content ?? '').replace(/([^\n])\s*(?=●\s*)/g, '$1\n')
  const lines = expanded.split(/\r?\n/).map((line) => line.trim()).filter(Boolean)
  const firstBullet = lines.findIndex((line) => /^●\s*/.test(line))
  const title = firstBullet > 0 ? lines.slice(0, firstBullet).join(' ').replace(/[:：]\s*$/, '') : ''
  const sourceItems = firstBullet >= 0 ? lines.slice(firstBullet) : lines
  const items = sourceItems.map((line) => line.replace(/^●\s*/, '').trim()).filter(Boolean)
  return { title, items: items.length ? items : lines }
}
