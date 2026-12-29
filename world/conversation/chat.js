const locales = ['en', 'zh', 'ja']
const questions = {
  projects: ['Which projects?', '做过哪些项目？', '代表作は？'],
  early: ['What’s his career history?', '工作经历？', '職歴は？'],
  leadership: ['How does he lead his team?', '他怎么带团队？', 'チームをどう率いていますか？'],
  skills: ['What’s his tech stack?', '他擅长哪些技术？', '得意な技術は何ですか？'],
  role: ['What was his role?', '他具体负责什么？', '本人の役割は？'],
  tech: ['What was the challenge?', '技术难点是什么？', '技術的な課題は？'],
  impact: ['What was the impact?', '带来了什么成果？', 'どんな成果がありましたか？'],
  contact: ['Get in touch', '怎么联系他？', '連絡先は？']
}

function el(tag, cls, text = '') {
  const node = document.createElement(tag)
  node.className = 'wc-' + cls
  node.textContent = text
  return node
}

function sources(ids, ctx, t) {
  const links = {
    cv: ['cv/', t('CV', '简历', '職務経歴書')],
    resume: ['resume.pdf', 'PDF'],
    xagentCase: ['work/x-agent/', 'X-Agent'],
    taviCase: ['work/tavi/', 'Tavi'],
    xerpaai: ['work/xerpaai/', 'XerpaAI'],
    uxlink: ['cv/#uxlink', 'UXLINK'],
    newspaper: ['work/morning-tab/#tests', 'Morning Tab'],
    paymentCase: ['work/xpense/', 'Xpense'],
    fde: ['services/fde/', 'FDE'],
    growth: ['services/seo-geo/', 'SEO / GEO'],
    xpense: ['blog/' + (ctx.lang === 'ja' ? '#x402-retry' : '#xpense'), t('Notes', '笔记', '記事')],
    mail: ['mailto:xiaozihao92@gmail.com', t('Email', '邮件', 'メール')],
    demo: ['/portfolio/demo.mp4', t('Watch demo', '播放演示', '動画を見る')]
  }
  const apps = {
    products: t('Projects', '项目', 'プロジェクト'),
    tavi: t('Try Tavi', '体验 Tavi', 'Tavi を試す'),
    contact: t('Contact', '联系', '連絡先'),
    lab: t('Open source', '开源作品', 'OSS'),
    notes: t('Notes', '笔记', '記事')
  }
  const aliases = {
    results: 'cv', approach: 'cv', earlier: 'cv', stages: 'products', work: 'lab', blog: 'notes',
    'x-agent': 'xagentCase', tavi: 'taviCase', 'screen-tavi': 'tavi',

  }
  const row = el('div','sources')
  for (const key of new Set(ids.map(id => aliases[id] || id))) {
    if (['screen-uxlink','screen-xerpaai','screen-x-agent'].includes(key)) {
      const link = el('a','link',t('View interface','查看界面','画面を見る')+' ↗')
      link.dataset.screen = key.slice(7)
      link.href = '#media/' + link.dataset.screen
      row.append(link)
    } else if (apps[key]) {
      const button = el('button','link', apps[key] + ' ↗')
      button.onclick = () => ctx.open(key)
      row.append(button)
    } else if (links[key]) {
      const [path, label] = links[key]
      const link = el('a', 'link', label + ' ↗')
      link.href = /^(\/|mailto:)/.test(path) ? path : ctx.base + path
      if (!path.startsWith('mailto:')) link.target = '_blank'
      link.rel = 'noopener noreferrer'
      row.append(link)
    }
  }
  return row
}

function profileSuggestions(state, t, names) {
  if (state?.topic === 'projects') return Object.values(names)
  const topics = state?.activeProjects?.length
    ? ['role', 'tech', 'impact', 'projects']
    : ['projects', 'early', 'leadership', 'skills', 'contact']
  return topics.filter(key => key !== state?.topic).slice(0, 4).map(key => t(...questions[key]))
}

// The example in portfolio/tavi.webp shows 1,000 USDC and a 50 USDC → 0.020 ETH quote.
function demoReply(question, previous, t) {
  const balance = t('Check balance', '查余额', '残高を確認')
  const quote = n => t(`Swap ${n} USDC for ETH`, `${n} USDC 能换多少 ETH？`, `${n} USDC は何 ETH？`)
  const review = t('Review quote', '核对报价', '見積もりの確認')
  const cancel = t('Cancel', '取消', 'キャンセル')
  const example = t('Example balance', '示例余额', '残高の例')
  const text = question.normalize('NFKC').toLowerCase().replace(/(\d),(?=\d{3}\b)/g, '$1')
  const start = [balance, quote(50)]
  const reply = (body, prompts = start, amount, value, detail) => ({body, prompts, amount, value, detail})
  if (/cancel|stop|取消|算了|不要|キャンセル|やめ/.test(text))
    return reply(t('Stopped. No funds moved.', '已停止演示，未动用资金。', 'デモを中止しました。資金の移動はありません。'))
  if (/balance|余额|残高|还有多少|how much.*(?:wallet|have)/.test(text))
    return reply(example, [quote(50), quote(100)], null, '1,000 USDC', 'BNB Smart Chain')
  if (/confirm|review|approve|execute|proceed|确认|核对|成交|执行|继续|確認|承認|実行/.test(text)) {
    if (!previous?.amount) return reply(t('Ask for a quote first.', '先输入金额询价吧。', 'まず金額を入力してください。'), [quote(50)])
    return reply(t('In Tavi, you’d confirm separately in the Mini App. This demo stops here.',
      '正式使用时，需要到 Mini App 单独确认。演示到这里结束。', '実際の取引にはミニアプリでの承認が必要です。デモはここまでです。'),
      start, null, previous.value, previous.amount + ' USDC → Binance-Peg ETH')
  }
  const amounts = text.match(/[+-]?(?:\d*\.)?\d+/g) || []
  // The simulated quote supports a single direction only.
  const request = text.trim().replace(/[?？。!！]+$/,'').trim()
  const valid = /^(?:(?:swap|quote|how about|what about|exchange|convert|swap for|换|兑换|用)\s*)?[+-]?(?:\d*\.)?\d+\s*(?:usdc)?\s*(?:呢|は|(?:(?:to|for|into|→|->|能换多少|能换|换成|兑换为|换|兑换|は何|を)\s*)eth(?:に交換)?)?$/.test(request)
  if (amounts.length && (!valid || amounts.length > 1))
    return reply(t('Try one USDC amount at a time for an ETH quote.', '演示支持 USDC 换 ETH，每次输入一个金额。', 'USDC から ETH への見積もりです。金額は一度に一つ入力してください。'))
  if (amounts.length === 1) {
    const amount = Number(amounts[0])
    if (amount < 0.01 || amount > 1000 || !/^\d*(?:\.\d{1,2})?$/.test(amounts[0]))
      return reply(t('Enter 0.01 to 1,000 USDC, up to two decimal places.', '请输入 0.01 到 1,000 USDC，最多两位小数。', '0.01〜1,000 USDC の範囲で小数第2位まで入力してください。'))
    const value = '≈ ' + (amount / 2500).toLocaleString('en-US', {minimumFractionDigits:3, maximumFractionDigits:6}) + ' ETH'
    return reply(t('Example quote', '模拟报价', '見積もり例') + ' · ' + amount + ' USDC',
      [review, quote(amount === 100 ? 50 : 100), cancel], amount, value, 'Binance-Peg ETH · BNB Smart Chain')
  }
  return reply(t('I can show a sample balance or quote USDC in ETH. Try “50 USDC”.',
    '可以查示例余额，或输入「50 USDC」看看能换多少 ETH。','残高の例と ETH の見積もりを表示できます。「50 USDC」と入力してみてください。'))
}

export function renderChat(id, ctx) {
  const demo = id === 'tavi'
  const lang = locales.indexOf(ctx.lang)
  const t = (...words) => words[lang]
  const root = el('section', 'chat')
  const hint = demo ? t('Demo only · No wallet or trades', '模拟演示 · 不连钱包，不交易', 'デモ専用 · ウォレット接続・取引なし')
    : t('Public profile · Local chat', '公开资料 · 本地问答', '公開情報 · 端末内で回答')
  const placeholder = demo ? t('Enter a USDC amount…', '输入 USDC 金额…', 'USDC の金額を入力…')
    : t('Ask about Zihao…', '想了解肖子浩的哪方面？', '肖子浩について質問…')
  root.innerHTML = `
    <div class="wc-feed">
      <div class="wc-intro">
        <div class="wc-avatar${demo ? ' wc-tavi' : ''}"><img alt=""></div>
        <strong>${demo ? 'Tavi' : t('Zihao’s assistant', '肖子浩的助手', '肖子浩のアシスタント')}</strong>
      </div>
      <div class="wc-log" role="log" aria-live="polite"></div>
      <div class="wc-prompts"></div>
    </div>
    <div class="wc-bottom">
      <div class="wc-meta"><span>${hint}</span><button hidden>${t('Clear chat','清空对话','履歴を消去')}</button></div>
      <form>
        <textarea rows="1" maxlength="600" placeholder="${placeholder}" aria-label="${placeholder}"></textarea>
        <button type="submit" disabled aria-label="${t('Send','发送','送信')}">
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 16V4m-6 6 6-6 6 6"/></svg>
        </button>
      </form>
    </div>`
  const find = selector => root.querySelector(selector)
  const feed = find('.wc-feed'), log = find('.wc-log'), prompts = find('.wc-prompts')
  const input = find('textarea'), clear = find('.wc-meta button'), send = find('form button')
  find('img').src = demo ? '/portfolio/tavi.webp' : ctx.portrait
  let state, job

  function suggest(options) {
    prompts.replaceChildren(...options.map(value => {
      const button = el('button', 'prompt', value)
      button.onclick = () => ask(value)
      return button
    }))
  }

  function resize() {
    input.style.height = 'auto'
    input.style.height = Math.min(96, input.scrollHeight) + 'px'
    send.disabled = Boolean(job) || !input.value.trim()
  }

  function reset() {
    job?.abort()
    job = state = undefined
    clear.hidden = true
    prompts.lang = ctx.lang
    input.value = ''
    input.style.height = ''
    send.disabled = true
    const greeting = demo
      ? t('Hi, I’m Tavi. Check your sample balance or ask how much ETH you could get for 50 USDC.',
        '你好，我是 Tavi。可以先查余额，也可以问我 50 USDC 能换多少 ETH。', 'こんにちは、Tavi です。残高を確認したり、50 USDC が何 ETH になるか聞いたりできます。')
      : t('Hi! I can walk you through Zihao’s projects, career and how he leads a team. What would you like to know?',
        '你好！想聊聊肖子浩做过的项目、工作经历，还是他怎么带团队？', 'こんにちは。肖子浩のプロジェクトや職歴、チームでの役割についてお答えします。')
    log.replaceChildren(el('div', 'bubble', greeting))
    suggest(demo ? demoReply('', null, t).prompts : profileSuggestions(null, t))
    feed.scrollTop = 0
  }

  async function ask(raw) {
    const question = raw.trim()
    if (!question || job) return
    const task = job = new AbortController()
    const timer = setTimeout(() => task.abort(), 4500)
    const keyboardPrompt = prompts.contains(document.activeElement) && document.activeElement.matches(':focus-visible')
    const user = el('div', 'bubble', question)
    user.classList.add('wc-out')
    const bubble = el('div', 'bubble', t('Checking…', '查阅中…', '確認中…'))
    log.append(user, bubble)
    prompts.replaceChildren()
    clear.hidden = false
    if (raw === input.value) input.value = ''
    resize()
    feed.scrollTop = feed.scrollHeight
    try {
      if (demo) {
        state = demoReply(question, state, t)
        bubble.textContent = state.body
        if (state.value) bubble.append(el('strong','value',state.value),el('span','detail',state.detail))
        suggest(state.prompts)
      } else {
        const {answer,names} = await import('../../portfolio/chat/agent.js?v=deck2')
        if (job !== task || task.signal.aborted) throw new Error('Cancelled')
        const result = await answer(question, state, lang, task.signal)
        if (job !== task) return
        state = result
        const local = (...words) => words[state.lang]
        bubble.lang = prompts.lang = locales[state.lang]
        bubble.replaceChildren(...state.facts.map(fact => el('p','fact',fact)), sources(state.sources,ctx,local))
        suggest(profileSuggestions(state, local, names))
        document.dispatchEvent(new Event('portfolio-answer'))
      }
    } catch {
      if (job !== task) return
      bubble.textContent = t('Please try again.', '请重试。', 'もう一度お試しください。')
      suggest([question])
    } finally {
      clearTimeout(timer)
      if (job === task) {
        job = null
        resize()
        if (feed.scrollHeight > feed.clientHeight) {
          // Short landscape views may have room for only the reply.
          const fits = bubble.offsetTop + bubble.offsetHeight - user.offsetTop + 18 <= feed.clientHeight
          feed.scrollTop = fits ? user.offsetTop - 12 : bubble.offsetTop - 5
        }
        if (keyboardPrompt && document.activeElement === document.body) prompts.firstElementChild?.focus({preventScroll:true})
        if (matchMedia('(pointer: fine)').matches && root.contains(document.activeElement)) input.focus({preventScroll:true})
      }
    }
  }
  root.dispose = () => {
    job?.abort()
    job = undefined
  }
  clear.onclick = reset
  find('form').onsubmit = event => { event.preventDefault(); ask(input.value) }
  input.oninput = resize
  input.onkeydown = event => {
    if (event.key === 'Enter' && !event.shiftKey && !event.isComposing && event.keyCode !== 229) {
      event.preventDefault()
      ask(input.value)
    }
  }
  reset()
  return root
}
