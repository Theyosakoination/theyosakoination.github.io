// Bấm vào ảnh trong thư viện hoặc poster để xem ảnh to. Ảnh đầu trang và ảnh nền các mục không mở.
{
  const words = {
    vi: ['Đóng', 'Ảnh trước', 'Ảnh sau'], en: ['Close', 'Previous photo', 'Next photo'], ja: ['閉じる', '前の写真', '次の写真'],
  }
  const box = document.createElement('dialog')
  box.className = 'viewer'
  box.innerHTML = '<img alt=""><p></p><button class="prev">‹</button><button class="next">›</button><button class="close">×</button>'
  document.body.append(box)
  const [img, note, prev, next, close] = box.children
  let list = [], at = 0, startX = null

  const opens = (i) => i.closest('.gallery, .posters, .poster')
  const show = (n) => {
    at = (n + list.length) % list.length
    const i = list[at], credit = i.parentElement.querySelector('figcaption')?.textContent
    img.sizes = '100vw'
    img.srcset = i.srcset
    img.src = i.getAttribute('src')
    img.alt = i.alt
    note.textContent = [list.length > 1 && `${at + 1} / ${list.length}`, credit].filter(Boolean).join(' · ')
  }
  const open = (i) => {
    const group = i.closest('.posters, section:not(.by-year)')
    list = group ? [...group.querySelectorAll('.photo img')].filter(opens) : [i]
    const w = words[document.documentElement.lang] ?? words.vi
    ;[close, prev, next].forEach((b, k) => b.setAttribute('aria-label', w[k]))
    prev.hidden = next.hidden = list.length < 2
    show(Math.max(0, list.indexOf(i)))
    box.showModal()
  }

  document.addEventListener('click', (e) => {
    if (box.contains(e.target) || e.defaultPrevented || e.ctrlKey || e.metaKey || e.shiftKey) return
    // Chữ và nút nằm trên ảnh giữ nguyên tác dụng của chúng.
    if (e.target.closest('h1, h2, h3, p, button, summary, input, textarea, a') && !e.target.closest('.posters .photo')) return
    const i = document.elementsFromPoint(e.clientX, e.clientY).find((x) => x.matches('main .photo img'))
    if (!i || !opens(i)) return
    e.preventDefault()
    open(i)
  })
  document.addEventListener('keydown', (e) => {
    if (box.open) {
      if (e.key === 'ArrowLeft') show(at - 1)
      if (e.key === 'ArrowRight') show(at + 1)
    } else if ((e.key === 'Enter' || e.key === ' ') && e.target.matches?.('.photo img') && opens(e.target)) {
      e.preventDefault()
      open(e.target)
    }
  })
  box.addEventListener('click', (e) => {
    if (e.target === prev) show(at - 1)
    else if (e.target === next) show(at + 1)
    else box.close()
  })
  box.addEventListener('pointerdown', (e) => { startX = e.pointerType === 'touch' && e.isPrimary ? e.clientX : null })
  box.addEventListener('touchend', (e) => {
    const move = startX === null || e.touches.length ? 0 : e.changedTouches[0].clientX - startX
    if (Math.abs(move) < 50 || list.length < 2 || visualViewport.scale > 1) return
    e.preventDefault()
    show(at + (move < 0 ? 1 : -1))
  })
}
