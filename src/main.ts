const start = Date.parse(document.querySelector<HTMLTimeElement>('#start')!.dateTime)
const end = Date.parse(document.querySelector<HTMLTimeElement>('#end')!.dateTime)
const countdown = document.querySelector<HTMLElement>('#countdown')!
const digits = countdown.querySelectorAll('b')
let timeout: number

function updateTimer() {
  clearTimeout(timeout)
  const now = Date.now()
  const seconds = Math.ceil((start - now) / 1000)
  if (seconds > 0) {
    const values = [Math.floor(seconds / 86400), Math.floor(seconds / 3600) % 24,
      Math.floor(seconds / 60) % 60, seconds % 60]
    digits.forEach((digit, i) => {
      const value = String(values[i]).padStart(2, '0')
      if (value !== digit.textContent) digit.textContent = value
    })
    timeout = window.setTimeout(updateTimer, (start - now) % 1000 || 1000)
  } else {
    countdown.removeAttribute('aria-label')
    countdown.setAttribute('role', 'status')
    countdown.textContent = now < end ? 'The reception is underway' : 'Thank you for your prayers'
    if (now < end) timeout = window.setTimeout(updateTimer, end - now)
  }
  countdown.hidden = false
}
updateTimer()
document.addEventListener('visibilitychange', () => document.hidden ? clearTimeout(timeout) : updateTimer())
window.addEventListener('pageshow', updateTimer)

// Never send guests a link to a local drive or development server.
const webLink = location.protocol === 'https:' ? ['', location.origin + '/'] : []
const invitation = [
  'OASIS DELIGHT · Housewarming Ceremony',
  'Mishal & Lubna warmly invite you and your family.',
  'Wednesday, 30 December 2026 · 5:00 PM – 9:00 PM IST',
  ...webLink,
  '', 'Get Directions: ' + document.querySelector<HTMLAnchorElement>('.directions')!.href
].join('\n')
for (const link of document.querySelectorAll<HTMLAnchorElement>('.share')) {
  link.href = 'https://wa.me/?text=' + encodeURIComponent(invitation)
}

const reduced = matchMedia('(prefers-reduced-motion: reduce)')
if (!reduced.matches && 'IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue
      entry.target.classList.add('visible')
      observer.unobserve(entry.target)
    }
  }, { threshold: 0.08 })
  document.querySelectorAll('[data-reveal]').forEach(element => {
    element.classList.add('waiting')
    observer.observe(element)
  })
}

const hero = document.querySelector<HTMLElement>('.hero')!
const landscape = document.querySelector<HTMLElement>('.landscape')!
let queued = false
function parallax() {
  if (queued || reduced.matches) return
  queued = true
  requestAnimationFrame(() => {
    queued = false
    const y = Math.max(0, window.scrollY)
    if (y <= hero.offsetHeight) landscape.style.transform = 'translateY(' + y * 0.09 + 'px)'
  })
}
window.addEventListener('scroll', parallax, { passive: true })
reduced.addEventListener?.('change', () => { landscape.style.transform = '' })

