/* =====================================================================
   근태관리 계산기 사용법 — 화면 동작
   외부 라이브러리 없음. 스크립트가 실패해도 문서는 그대로 읽힌다.
   ===================================================================== */
(() => {
  'use strict'

  const $ = (sel) => document.querySelector(sel)
  const $$ = (sel) => [...document.querySelectorAll(sel)]

  // ── 1. 화면 밝기 ──────────────────────────────────────────────────
  // 자동 → 밝게 → 어둡게 순으로 돈다. 고른 값은 이 브라우저에만 남는다.
  const THEMES = ['auto', 'light', 'dark']
  const LABEL = { auto: '자동(기기 설정)', light: '밝게', dark: '어둡게' }
  const root = document.documentElement
  const themeBtn = $('#themeBtn')

  const applyTheme = (t) => {
    root.dataset.theme = t
    if (themeBtn) {
      themeBtn.title = `화면 밝기: ${LABEL[t]} (눌러서 바꾸기)`
      themeBtn.setAttribute('aria-label', themeBtn.title)
    }
  }

  let stored = null
  try {
    stored = localStorage.getItem('theme')
  } catch {
    /* 저장소가 막힌 브라우저 — 자동으로 둔다 */
  }
  applyTheme(THEMES.includes(stored) ? stored : 'auto')

  themeBtn?.addEventListener('click', () => {
    const next = THEMES[(THEMES.indexOf(root.dataset.theme) + 1) % THEMES.length]
    applyTheme(next)
    try {
      localStorage.setItem('theme', next)
    } catch {
      /* 저장 못 해도 이번 방문에는 적용된다 */
    }
  })

  // ── 2. 좁은 화면 목차 서랍 ─────────────────────────────────────────
  const toc = $('#toc')
  const scrim = $('#scrim')
  const menuBtn = $('#menuBtn')

  const setDrawer = (open) => {
    toc?.classList.toggle('is-open', open)
    if (scrim) scrim.hidden = !open
    menuBtn?.setAttribute('aria-expanded', String(open))
    document.body.style.overflow = open ? 'hidden' : ''
  }
  menuBtn?.addEventListener('click', () =>
    setDrawer(menuBtn.getAttribute('aria-expanded') !== 'true'),
  )
  scrim?.addEventListener('click', () => setDrawer(false))
  toc?.addEventListener('click', (e) => {
    if (e.target.closest('a')) setDrawer(false)
  })
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') setDrawer(false)
  })

  // ── 3. 지금 읽는 곳을 목차에 표시 ──────────────────────────────────
  const links = $$('.toc a[href^="#"]')
  const sections = links
    .map((a) => document.getElementById(a.getAttribute('href').slice(1)))
    .filter(Boolean)

  const markCurrent = (id) => {
    links.forEach((a) => {
      if (a.getAttribute('href') === '#' + id) a.setAttribute('aria-current', 'true')
      else a.removeAttribute('aria-current')
    })
  }

  if (sections.length && 'IntersectionObserver' in window) {
    const seen = new Set()
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) seen.add(en.target.id)
          else seen.delete(en.target.id)
        })
        const current = sections.find((s) => seen.has(s.id))
        if (current) markCurrent(current.id)
        else if (window.scrollY < sections[0].offsetTop - 200) markCurrent('')
      },
      { rootMargin: '-15% 0px -70% 0px', threshold: 0 },
    )
    sections.forEach((s) => io.observe(s))
  }

  // ── 4. 맨 위로 ────────────────────────────────────────────────────
  const toTop = $('#toTop')
  const onScroll = () => {
    if (toTop) toTop.hidden = window.scrollY < 600
  }
  addEventListener('scroll', onScroll, { passive: true })
  onScroll()
  toTop?.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }))

  // ── 5. 휴무 정산 계산기 ───────────────────────────────────────────
  // 계산기(SPEC 3-5)와 같은 식:
  //   남은 휴무 = max(공식 휴무 − 사용 휴무, 0)
  //   하루치   = 하루 소정시간 × 시급 × 1.5 + 하루 소정 중 야간시간 × 시급 × 0.5
  //   수당     = 남은 휴무 × 하루치  (그달 합계에서 원 미만 버림)
  // 하루 소정시간은 (퇴근 − 출근 − 휴게), 최대 8시간.
  const OUT = $('#cOut')
  const ids = ['cWage', 'cHours', 'cNight', 'cOfficial', 'cUsed']
  const inputs = ids.map((id) => document.getElementById(id))

  const won = (n) => Math.floor(n + 1e-9).toLocaleString('ko-KR') + '원'
  const num = (el, min, max) => {
    const v = Number(el?.value)
    if (!Number.isFinite(v)) return min
    return Math.min(max, Math.max(min, v))
  }
  const fmtDay = (n) => (Number.isInteger(n) ? String(n) : n.toFixed(1))

  const render = () => {
    if (!OUT) return
    const [wageEl, hoursEl, nightEl, officialEl, usedEl] = inputs
    const wage = num(wageEl, 0, 1_000_000)
    const hours = num(hoursEl, 0, 8)
    const night = num(nightEl, 0, 16)
    const official = num(officialEl, 0, 31)
    // 사용 휴무는 반휴 때문에 0.5일 단위
    const used = Math.round(num(usedEl, 0, 31) * 2) / 2

    const left = Math.max(0, official - used)
    const dayBase = hours * wage * 1.5
    const dayNight = night * wage * 0.5
    const perDay = dayBase + dayNight
    const pay = left * perDay

    const rows = [['하루 소정 ' + hours + '시간 × 시급 × 1.5', won(dayBase)]]
    if (night > 0) rows.push(['야간 ' + night + '시간 × 시급 × 0.5', won(dayNight)])
    rows.push(['못 쉰 휴무 하루치', won(perDay)])
    rows.push(['남은 휴무 (' + fmtDay(official) + '일 − ' + fmtDay(used) + '일)', fmtDay(left) + '일'])

    const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
    OUT.innerHTML =
      rows
        .map(([k, v]) => `<span class="r"><span>${esc(k)}</span><span>${esc(v)}</span></span>`)
        .join('') +
      `<span class="r r--total"><span>휴무 정산 수당</span><b>${esc(won(pay))}</b></span>` +
      (left === 0
        ? '<span class="msg">공식 휴무만큼(또는 더) 쉬었으면 0원이 맞아요. 더 쉬었다고 깎이지는 않아요.</span>'
        : `<span class="msg">그달이 끝나고 미입력 날이 없을 때 급여 명세에 들어가요. 실제로 쉰 날이 있다면 그날을 <b>휴무</b>로 찍어야 이 금액이 줄어들어요.</span>`)
  }
  inputs.forEach((el) => el?.addEventListener('input', render))
  render()

  // ── 6. 자주 묻는 질문은 하나씩 펼침 ─────────────────────────────────
  const faqs = $$('.faq details')
  faqs.forEach((d) =>
    d.addEventListener('toggle', () => {
      if (d.open) faqs.forEach((o) => o !== d && (o.open = false))
    }),
  )
  // 주소 끝 #faq-… 로 들어오면 그 질문을 펼친다
  const openFromHash = () => {
    const el = location.hash && document.getElementById(location.hash.slice(1))
    if (el && el.tagName === 'DETAILS') el.open = true
  }
  addEventListener('hashchange', openFromHash)
  openFromHash()
})()
