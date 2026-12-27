// Tuyết rơi nhẹ trên toàn trang. Không chạy khi máy tắt hiệu ứng, dừng khi chuyển sang tab khác.
if (document.body.dataset.season && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const sky = document.createElement('canvas'), pen = sky.getContext('2d')
  sky.className = 'snow'
  sky.setAttribute('aria-hidden', 'true')
  document.body.append(sky)
  let wide, high, flakes = [], before = 0
  const flake = () => ({ x: Math.random() * wide, y: Math.random() * high, r: 1.2 + Math.random() * 2.6, sway: Math.random() * 6.28 })
  const size = () => {
    const ratio = Math.min(devicePixelRatio || 1, 2)
    wide = innerWidth
    high = innerHeight
    sky.width = wide * ratio
    sky.height = high * ratio
    pen.scale(ratio, ratio)
    // Trắng ngả xanh để bông tuyết vẫn thấy được trên nền trắng.
    pen.fillStyle = '#d3e4ed'
    const many = Math.min(60, Math.round(wide / 20))
    flakes = Array.from({ length: many }, (_, i) => flakes[i] ?? flake())
  }
  const fall = (now) => {
    // Hết mùa khi trang vẫn đang mở: dọn tuyết.
    if (!document.body.dataset.season) return sky.remove()
    const step = Math.min(now - before, 50) / 1000
    before = now
    pen.clearRect(0, 0, wide, high)
    for (const f of flakes) {
      f.y += (16 + f.r * 14) * step
      f.sway += step
      if (f.y > high + 5 || f.x > wide + 20) Object.assign(f, flake(), { y: -5 })
      pen.beginPath()
      pen.arc(f.x + Math.sin(f.sway) * 12, f.y, f.r, 0, 6.29)
      pen.fill()
    }
    requestAnimationFrame(fall)
  }
  size()
  addEventListener('resize', size)
  requestAnimationFrame(fall)
}
