(() => {
  const bar = document.querySelector('.paper-bar')
  const updateProgress = () => {
    const height = document.documentElement.scrollHeight - innerHeight
    bar.style.setProperty('--read', height > 0 ? Math.max(0, Math.min(1, scrollY / height)) : 0)
  }
  addEventListener('scroll', updateProgress, {passive:true})
  addEventListener('pageshow', updateProgress)
  addEventListener('resize', updateProgress)
  if (window.ResizeObserver) new ResizeObserver(updateProgress).observe(document.body)
  const lang = document.querySelector('.paper-tools .lang')
  const menus = [...bar.querySelectorAll('details')]
  function closeMenus(except) {
    for (const menu of menus) if (menu !== except) menu.open = false
  }
  for (const menu of menus) {
    menu.addEventListener('toggle', () => { if (menu.open) closeMenus(menu) })
    menu.addEventListener('focusout', event => {
      if (event.relatedTarget && !menu.contains(event.relatedTarget)) menu.open = false
    })
    menu.addEventListener('keydown', event => {
      if (event.key === 'Escape') {
        menu.open = false
        menu.querySelector('summary').focus()
      }
    })
  }
  document.addEventListener('click', event => closeMenus(event.target.closest('details')))
  addEventListener('pageshow', event => { if (event.persisted) closeMenus() })
  lang.addEventListener('toggle', () => {
    if (!lang.open) return
    const current = [...document.querySelectorAll('main section[id], main article[id]')]
      .reverse().find(item => !item.hidden && item.getBoundingClientRect().top < innerHeight * .3)
    for (const link of lang.querySelectorAll('a')) {
      const differentCatalog = document.querySelector('.journal-cover') &&
        (link.hreflang==='ja') !== (document.documentElement.lang==='ja')
      link.hash = differentCatalog ? '' : current?.id || (scrollY ? location.hash : '')
      link.search = location.search
    }
  })
  // CV answers include source links from the original portfolio.
  document.addEventListener('DOMContentLoaded', () => {
    const chat = document.querySelector('.cv-page #ask')
    if (!chat) return
    const targets = { 'x-agent':'work/x-agent/',tavi:'work/tavi/',xpense:'work/xpense/',xerpaai:'work/xerpaai/',uxlink:'cv/#uxlink',results:'about', projects:'products', stages:'products', approach:'about', work:'lab', earlier:'cv/#career' }
    const home = document.querySelector('nav .brand').pathname
    new MutationObserver(() => {
      for (const link of chat.querySelectorAll('a[href*="#"]')) {
        if (link.origin !== location.origin || link.pathname !== home) continue
        const key = link.hash.slice(1)
        const target = targets[key] || (key.startsWith('screen-') ? key : '')
        if (target) link.href = home + (target.includes('/') ? target : '#' + target)
      }
    }).observe(chat, {childList:true, subtree:true})
  })
  const size = document.querySelector('.paper-size')
  size.hidden = false
  size.onclick = () => {
    const expanded = document.body.classList.toggle('paper-wide')
    size.title = expanded ? size.dataset.min : size.dataset.max
    size.setAttribute('aria-label', size.title)
  }

  // The source link still opens the image when native dialogs are unavailable.
  if (!window.HTMLDialogElement) return
  for (const link of document.querySelectorAll('.study figure a:has(img)')) {
    link.setAttribute('aria-haspopup', 'dialog')
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
      event.preventDefault()
      const preview = document.createElement('dialog')
      preview.className = 'paper-image'
      const image = link.querySelector('img').cloneNode()
      image.src = link.href
      preview.setAttribute('aria-label', image.alt)
      const close = document.createElement('button')
      close.type = 'button'
      close.textContent = '×'
      close.setAttribute('aria-label', ({'zh-CN':'关闭', ja:'閉じる'})[document.documentElement.lang] || 'Close')
      preview.append(image, close)
      document.body.append(preview)
      preview.addEventListener('click', () => preview.close())
      preview.addEventListener('close', () => {
        preview.remove()
        link.focus({preventScroll:true})
      })
      preview.showModal()
    })
  }
})()
