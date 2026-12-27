// Lịch theo giờ máy người xem, mở ra ở tháng hiện tại.
// Ở chân trang là lịch nhỏ; ở trang Dự án (.agenda) có thêm nút đổi tháng và đánh dấu ngày có sự kiện.
{
  const words = {
    vi: { days: ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'], title: (y, m) => `Tháng ${m}, ${y}`, prev: 'Tháng trước', next: 'Tháng sau', left: (n) => `Còn ${n} ngày`, today: 'Đang diễn ra' },
    en: { days: ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'], title: (y, m) => `${new Date(y, m - 1).toLocaleString('en', { month: 'long' })} ${y}`, prev: 'Previous month', next: 'Next month', left: (n) => `${n} ${n === 1 ? 'day' : 'days'} to go`, today: 'On now' },
    ja: { days: ['月', '火', '水', '木', '金', '土', '日'], title: (y, m) => `${y}年${m}月`, prev: '前の月', next: '次の月', left: (n) => `あと${n}日`, today: '開催中' },
  }
  const make = (tag, text = '', attrs = {}) => {
    const node = Object.assign(document.createElement(tag), { textContent: text })
    for (const k in attrs) node.setAttribute(k, attrs[k])
    return node
  }
  const iso = (y, m, d) => [y, String(m + 1).padStart(2, '0'), String(d).padStart(2, '0')].join('-')
  const days = (from, to) => Math.round((Date.parse(to) - Date.parse(from)) / 864e5)

  const drawBox = (box) => {
    const now = new Date(), today = iso(now.getFullYear(), now.getMonth(), now.getDate())
    const lang = document.documentElement.lang, w = words[lang] ?? words.vi, agenda = box.closest('.agenda')
    const shown = new Date(now.getFullYear(), now.getMonth() + (box.shift ?? 0), 1), y = shown.getFullYear(), m = shown.getMonth()
    const state = [y, m, today, lang].join()
    if (box.drawn === state) return
    box.drawn = state

    // Sự kiện đã kết thúc tự rời khỏi lịch.
    const all = [...(agenda?.querySelectorAll('li[data-from]') ?? [])], events = all.filter((li) => li.dataset.to >= today)
    for (const li of all) li.hidden = !events.includes(li)
    if (agenda) agenda.querySelector('ul').hidden = !events.length
    for (const li of events) {
      const { from } = li.dataset
      let tag = li.querySelector('b')
      if (!tag) li.append(tag = make('b'))
      tag.textContent = from > today ? w.left(days(today, from)) : w.today
    }

    const table = make('table'), body = make('tbody'), head = make('tr'), caption = make('caption')
    head.append(...w.days.map((x) => make('th', x, { scope: 'col' })))
    body.append(head)
    const before = (shown.getDay() + 6) % 7, last = new Date(y, m + 1, 0).getDate()
    for (let first = 1 - before; first <= last; first += 7) {
      const row = make('tr')
      for (let i = first; i < first + 7; i++) {
        const real = i > 0 && i <= last, date = real && iso(y, m, i), cell = make('td', real ? i : '')
        const event = real && events.find((li) => li.dataset.from <= date && date <= li.dataset.to)?.querySelector('a')
        if (event) cell.replaceChildren(make('a', i, { href: event.getAttribute('href'), title: event.textContent, 'aria-label': `${i}: ${event.textContent}` }))
        if (date === today) cell.setAttribute('aria-current', 'date')
        row.append(cell)
      }
      body.append(row)
    }
    const title = make('span', w.title(y, m + 1), { 'aria-live': 'polite' })
    if (agenda) {
      const turn = (step, sign, label) => {
        const b = make('button', sign, { type: 'button', 'aria-label': label })
        b.addEventListener('click', () => {
          box.shift = (box.shift ?? 0) + step
          drawBox(box)
          box.querySelectorAll('button')[step > 0 ? 1 : 0].focus({ preventScroll: true })
        })
        return b
      }
      caption.append(turn(-1, '‹', w.prev), title, turn(1, '›', w.next))
    } else caption.append(title)
    table.append(caption, body)
    box.replaceChildren(table)
  }
  const draw = () => document.querySelectorAll('.calendar').forEach(drawBox)
  draw()
  // Sang ngày mới, tháng mới hoặc đổi trang: vẽ lại nếu cần.
  setInterval(draw, 30000)
  document.addEventListener('visibilitychange', draw)
  new MutationObserver(draw).observe(document.body, { childList: true, subtree: true })
}
