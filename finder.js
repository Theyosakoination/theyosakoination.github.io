// Tìm và lọc đội ngay trên trang. Khi gõ: không phân biệt dấu, hoa thường, dấu cách hay gạch nối.
{
  const plain = (s) => s.normalize('NFKC').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/[^\p{L}\p{N}\p{M}\s]/gu, '')
  const apply = (box) => {
    const input = box.querySelector('input'), words = plain(input.value).split(/\s+/).filter(Boolean), found = new Set()
    const on = (k) => box.querySelector(`[data-${k}][aria-pressed=true]`)?.dataset[k] ?? '', place = on('place'), state = on('state')
    // Bản đồ nằm giữa các mục đội chỉ hiện khi không tìm và không lọc.
    for (const map of box.querySelectorAll('[data-map]')) map.hidden = Boolean(words.length || place || state)
    for (const section of box.querySelectorAll('section:not([data-map])')) {
      let any = false
      for (const li of section.querySelectorAll('.teams > li')) {
        const text = plain([...li.querySelectorAll('strong, small'), { textContent: li.dataset.find }].map((x) => x.textContent).join(' ')), tight = text.replace(/\s/g, '')
        const stopped = 'stopped' in li.dataset
        const hit = (!place || place === section.id) && (!state || (state === 'stopped') === stopped) && (words.every((w) => text.includes(w)) || tight.includes(words.join('')))
        li.hidden = !hit
        if (hit) { any = true; found.add(li.querySelector('a').getAttribute('href')) }
      }
      section.hidden = !any
      const list = section.querySelector('details.list')
      if (list) list.open = Boolean(words.length || place || state)
    }
    box.querySelector('[role=status]').textContent = !words.length && !place && !state ? '' : found.size ? input.dataset.some.replace('{n}', found.size) : input.dataset.none
  }
  // Liên kết tới một mục đang đóng (chấm trên bản đồ, địa chỉ có #) thì mở mục đó. Bản đồ các đội chỉ mở một thành phố mỗi lần.
  const reveal = (id) => {
    const el = id ? document.getElementById(id) : null
    if (el?.matches('details')) { el.open = true; return el }
    el?.closest('details')?.setAttribute('open', '')
  }
  addEventListener('click', (e) => {
    const pin = e.target.closest?.('.homes .pin')
    if (!pin) return
    e.preventDefault()
    e.stopPropagation()
    reveal(pin.dataset.city)?.scrollIntoView({ block: 'nearest' })
  }, true)
  addEventListener('toggle', (e) => {
    const box = e.target
    if (!box.matches?.('details')) return
    if (box.open && box.parentElement.matches('.places')) { for (const x of box.parentElement.children) if (x !== box) x.open = false }
    // Đóng một danh sách dài khi đang ở giữa danh sách: đưa trang về nút vừa bấm.
    if (!box.open && box.matches('.list') && box.getBoundingClientRect().top < 0) box.scrollIntoView()
  }, true)
  reveal(decodeURIComponent(location.hash.slice(1)))
  const press = (box, k, value) => { for (const b of box.querySelectorAll(`[data-${k}]`)) b.setAttribute('aria-pressed', String(b.dataset[k] === value)) }
  addEventListener('input', (e) => { const box = e.target.closest?.('[data-finder]'); if (box) apply(box) })
  addEventListener('click', (e) => {
    const atlas = e.target.closest?.('.jump a[data-atlas]'), hidden = atlas && document.querySelector(`[data-finder] [data-map][hidden]${atlas.hash}`)
    if (hidden) {
      const box = hidden.closest('[data-finder]')
      box.querySelector('input').value = ''
      press(box, 'state', '')
      press(box, 'place', '')
      apply(box)
      requestAnimationFrame(() => hidden.scrollIntoView())
    }
    const b = e.target.closest?.('.filters button'), jump = e.target.closest?.('.jump a[data-group]')
    if (b) {
      const box = b.closest('[data-finder]'), k = 'place' in b.dataset ? 'place' : 'state', off = b.getAttribute('aria-pressed') === 'true'
      press(box, k, off ? '' : b.dataset[k])
      apply(box)
    } else if (jump) {
      // Nút ở đầu trang chọn sẵn nhóm đội rồi cuộn xuống ô tìm đội.
      const box = document.querySelector('[data-finder]')
      if (!box) return
      e.preventDefault()
      box.querySelector('input').value = ''
      press(box, 'state', '')
      press(box, 'place', jump.dataset.jump ?? jump.hash.slice(1))
      apply(box)
      box.scrollIntoView()
    }
  })
}
