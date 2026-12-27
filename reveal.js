// Thẻ đội bật lên lần lượt khi cuộn tới. Không có JavaScript hoặc máy tắt hiệu ứng thì thẻ hiện sẵn.
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const waiting = new Map()
  let next = 0
  const seen = new IntersectionObserver((entries) => {
    for (const e of entries) {
      const pop = waiting.get(e.target)
      // Thẻ nằm trong danh sách đang đóng chưa có kích thước: chờ tới khi danh sách mở.
      if (!pop || !e.boundingClientRect.height || (!e.isIntersecting && e.boundingClientRect.top > 0)) continue
      seen.unobserve(e.target)
      waiting.delete(e.target)
      if (!e.isIntersecting) { pop.finish(); continue }
      // Thẻ sau hiện sau thẻ trước 90 ms, nhưng không thẻ nào phải chờ quá 0,8 giây.
      const now = performance.now()
      next = Math.min(Math.max(now, next + 90), now + 800)
      pop.effect.updateTiming({ delay: next - now })
      pop.play()
    }
  }, { threshold: 0.15 })
  const prepare = () => {
    for (const li of waiting.keys()) if (!li.isConnected) { seen.unobserve(li); waiting.delete(li) }
    for (const li of document.querySelectorAll('.teams > li')) {
      if (li.popped) continue
      li.popped = true
      const pop = li.animate([
        { opacity: 0, transform: 'translateY(36px) scale(.86)' },
        { opacity: 1, transform: 'translateY(-4px) scale(1.03)', offset: 0.7 },
        { opacity: 1, transform: 'none' },
      ], { duration: 520, easing: 'ease-out', fill: 'backwards' })
      pop.pause()
      waiting.set(li, pop)
      seen.observe(li)
    }
  }
  prepare()
  new MutationObserver(prepare).observe(document.body, { childList: true, subtree: true })
  addEventListener('beforeprint', () => waiting.forEach((pop) => pop.finish()))
}
