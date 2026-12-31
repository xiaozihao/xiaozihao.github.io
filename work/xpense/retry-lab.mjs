// A teaching model of two sequential writes, separate from the Xpense SDK.
// In this example the first response is lost *after* the write commits.
// Neither attempt calls a network, creates a payment or signs a request.
export function compareOrders(mode) {
  if (!['reuse', 'rotate', 'ignore'].includes(mode)) throw new Error('Unknown scenario')
  const saved = new Map()
  const orders = []
  function write(key) {
    // The authenticated caller and order data are fixed in this experiment.
    const scope = JSON.stringify(['demo-user', 'book × 1', key])
    if (saved.has(scope)) return saved.get(scope)
    const id = 'ORD-0' + (orders.length + 1)
    orders.push(id)
    if (mode !== 'ignore') saved.set(scope, id)
    return id
  }
  const first = write('K1')
  const secondKey = mode === 'rotate' ? 'K2' : 'K1'
  const second = write(secondKey)
  return { first, secondKey, second, count: orders.length }
}

if (typeof document !== 'undefined') {
  const lab = document.getElementById('retry-lab')
  if (lab) {
    const choices = lab.querySelector('fieldset')
    const results = lab.querySelector('output')
    function show() {
      const mode = choices.querySelector('input:checked').value
      const { first, secondKey, second, count } = compareOrders(mode)
      results.querySelector('[data-first]').textContent = first
      results.querySelector('[data-key]').textContent = secondKey
      results.querySelector('[data-second]').textContent = second
      results.querySelector('[data-count]').textContent = count
      const sentence = lab.querySelector('[data-case="' + mode + '"]')
      results.querySelector('[data-conclusion]').textContent = sentence.textContent
    }
    choices.addEventListener('change', show)
    window.addEventListener('pageshow', show)
    show()
    choices.hidden = results.hidden = false
    lab.querySelector('[data-fallback]').hidden = true
  }
}
