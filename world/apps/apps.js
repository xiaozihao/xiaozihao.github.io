const email = 'xiaozihao92@gmail.com'
const github = 'https://github.com/lessthanno'
const linkedin = 'https://www.linkedin.com/in/zihao-xiao-59385810a/'
const profile = '/assets/avatar.jpg'

const icons = {
  out: 'M5 15 15 5 M5 5h10v10',
  go: 'M3 10h14 M11 4l6 6-6 6',
  copy: 'M7 7h10v11H7z M3 13V2h10',
  mail: 'M2 4h16v12H2z M2 5l8 6 8-6',
  down: 'M10 2v11 M5 8l5 5 5-5 M3 14v4h14v-4',
  check: 'M3 10l5 5 9-10'
}
const icon = key => `<svg aria-hidden="true" viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[key]}"/></svg>`
const link = (href, text, style = 'za-link', symbol = 'out') =>
  `<a href="${href}"${href.startsWith("/")?"":' target="_blank" rel="noopener"'} class="${style}">${text}${icon(symbol)}</a>`
const open = (id, text, style = 'za-btn') =>
  `<button type="button" class="${style}" data-za-open="${id}">${text}${icon('go')}</button>`
const i18n = lang => (en, zh, ja) => ({ en, zh, ja }[lang] || en)
const heading = (title, subtitle = '') => `<header class="za-head"><h2>${title}</h2>${subtitle ? `<p>${subtitle}</p>` : ''}</header>`

function about({ t, base, portrait }) {
  return `<div class="za-intro">
    <figure><img alt="Zihao Xiao" width="120" height="120" src="${portrait || profile}"/></figure>
    <div><h2>${t('Hi, I’m <em>Zihao.</em>', '你好，我是肖子浩', 'はじめまして、肖子浩です。')}</h2>
    <p>${t('肖子浩 · Haozi', 'Zihao Xiao · Haozi', 'Zihao Xiao · Haozi')}</p>
    <strong>${t('AI Agent Tech Lead', 'AI Agent 技术负责人', 'AIエージェント開発のテックリード')}</strong></div>
  </div>
  <div class="za-letter">
    <p>${t('I lead a product and engineering team of about 10 and still write code. At X-Agent, I built the preview and publishing tools so customers can make changes and go live without waiting on an engineer.', '我带着约 10 人的产品和研发团队，自己也写代码。在 X-Agent，我做了应用预览和发布工具，让客户能自己改、自己上线，少等一轮研发排期。', '約10人のプロダクト・開発チームを率いながら、自分でもコードを書いています。X-Agent では、お客さまが自分でアプリを確認し、修正して公開できる画面を実装しました。')}</p>
    <p>${t('I’m looking for my next role in AI applications or Web3 payments. I’m also open to remote projects.', '我在找 AI 应用和 Web3 支付方向的工作，也接远程项目。', 'AIアプリやWeb3決済の仕事を探しています。日本のチームとのリモート開発も歓迎です。')}</p>
  </div>
  <div class="za-actions">${open('contact', t('Say hello','联系我','連絡する'), 'za-btn za-dark')}
    ${link(base+'cv/',t('Résumé','看简历','経歴を見る'),'za-btn')}
    ${link(base+'resume.pdf', 'PDF','za-link','down')}
  </div>
  <div class="za-cases">${[
    ['x-agent','X-Agent', t('From a prompt to a live app','从一句话到应用上线','一文の指示からアプリ公開まで')],
    ['tavi','Tavi',t('A Telegram assistant that asks before spending','Telegram 里先询价，再决定是否交易','Telegramで見積もりと取引承認を分ける')],
    ['xpense','Xpense',t('When can an agent retry a payment?', '支付超时后，AI 能重试吗？','決済を再試行できる条件')]
  ].map(([slug,name,text]) => link(base+'work/'+slug+'/',`<b>${name}</b><span>${text}</span>`,'za-case')).join('')}</div>`
}

function products({ t, base }) {
  const items = [
    ['X-Agent','x-agent','studio', t('I built the preview and publishing flow. Customers can reopen a saved app even after its sandbox is gone.', '我做了应用预览和发布界面，还设计了源码恢复方案。临时环境回收后，客户也能接着改。','プレビューと公開の画面を実装し、実行環境がなくなっても保存したアプリを編集できるように復元の仕組みを設計しました。')],
    ['Tavi','tavi','tavi',t('My team connected Telegram to a wallet. Ask for a quote in chat, then decide whether to approve the trade in the Mini App.', '我带队把 Telegram 和钱包接通。用户先在聊天里询价，再到 Mini App 确认交易。','Telegramとウォレットの連携を担当しました。チャットで見積もりを確認し、取引はミニアプリで承認します。')],
    ['Xpense','xpense',null,t('I implemented HTTP 402 handling in the payment SDK. A paid request can be retried only once, with proof of payment.','我在支付 SDK 里实现了 HTTP 402 处理。Agent 拿到支付凭证后，最多重试一次。','決済SDKのHTTP 402処理を実装。支払いの証明を受け取った場合に限り、一度だけ再送します。')],
    ['XerpaAI','xerpaai','models', t('I designed a workflow for editors to compare drafts from different models and use readership data to choose the next topic.', '我设计了编辑选稿和复盘的流程。用同一份需求对比多个模型的稿件，再根据阅读数据选下一个话题。','複数のモデルが書いた原稿を編集者が並べて読み、公開後の閲覧データを次の企画に生かす流れを設計しました。')],
    ['UXLINK',null,'discover',t('I led the work to trace community invitations and reward the people who brought in new members.', '我带队把好友关系做成社交图谱，社区可以查到谁邀请了新成员，按贡献发奖励。','招待の経路をたどり、新しいメンバーを紹介した人に報酬を渡す機能の開発を率いました。')]
  ]
  return items.map(([name,slug,image,body]) => `<article class="za-project">
    ${slug==='x-agent' ? `<div class="za-demo"><video muted playsinline preload="none" poster="/portfolio/studio.webp" src="/portfolio/demo.mp4" aria-label="X-Agent · ${t('Silent demo','无声演示','音声なしのデモ')}"></video><button class="za-launch"><span>▶</span> ${t('Play demo','播放演示','デモを再生')}</button></div><small>${t('Silent demo · Historical market data','无声演示 · 历史行情','音声なしのデモ · 過去の相場データ')}</small>` :
      slug==='xpense' ? `<dl class="payment-rule">
       <div><dt>HTTP 402</dt><dd>${t('Payment required','服务要求付款','支払いが必要')}</dd></div>
       <div><dt>${t('No proof','没有支付凭证','支払い証明なし')}</dt><dd>${t('Stop','停止请求','再送しない')}</dd></div>
       <div><dt>${t('Proof received','已收到凭证','支払い証明あり')}</dt><dd>${t('Retry once at most','最多重试一次','再送は最大1回')}</dd></div>
      </dl>` :
      `<a href="/portfolio/${image}.webp" target="_blank" rel="noopener" class="za-shot"><img loading="lazy" alt="${name} · ${t('Open full image','查看原图','画像を拡大')}" src="/portfolio/${image}.webp"></a>`}
    <h2>${name}</h2><p>${body}</p><div class="za-actions">
    ${slug ? link(base+'work/'+slug+'/',t('Read the case study','看完整案例','開発事例を読む')) : link('https://docs.uxlink.io/layer/whitepaper/white-paper',t('White paper','白皮书','ホワイトペーパー'))}
    ${slug==='tavi' ? open('tavi',t('Try the demo','试试演示','デモを試す'),'za-btn') : ''}
    </div>
    <aside class="case-more">
    ${link(base+'cv/#'+(slug||'uxlink'),t('My role','我的职责','担当範囲'))}
    ${open('ask',t('Ask about my work','问问我的经历','職歴について質問する'),'za-link')}
    </aside></article>`).join('')
}

function lab({ t, base }) {
  const repos = [
    ['Layntra',github+'/Layntra','e1a489c134d04ca1bc822e81f7212c77d71221c7','layntra',t('Edit Figma files from Codex via MCP, check the result and undo a change.', '用 Codex 通过 MCP 编辑 Figma 设计稿，改完能回读，也能撤销。','CodexからMCP経由でFigmaを編集し、結果の確認や取り消しができます。')],
    ['Morning Tab',github+'/codex-morning-tab','1c8cec1c44f998e479ca89e1286e8a11906be170','morning',t('A personal newspaper for ChatGPT and Codex. If every source fails, yesterday’s edition stays available.', '给 ChatGPT 和 Codex 做的个人报纸。所有来源都读不到时，还能看上一期。','ChatGPTとCodexで読む自分用の新聞です。すべての配信元で取得に失敗しても前号が残ります。')],
    ['Engram Agent',github+'/engram-agent','2b7787ec78e27663c697b0bd89f8487191db373f','engram',t('Keep a local record of recent development work for your next coding session.', '在本地整理近期开发记录，下次打开会话能接着做。','開発の記録をローカルにまとめ、次のセッションで作業を再開できます。')],
    ['Xpense','https://github.com/xagentAI/xpense','c382908a06f78ad359ea2035a0d5f9f107479ed1',null,t('I wrote the x402 retry logic for our payment SDK. It only retries once, with proof of payment.', '我为团队的支付 SDK 写了 x402 重试逻辑。拿到凭证才重试，最多一次。','チームの決済SDKでx402の再送処理を実装しました。支払い証明がある場合のみ、最大1回再送します。')]
  ]
  return heading(t('Open source','我的开源项目与贡献','オープンソース活動')) +
    repos.map(([name,repo,commit,image,body])=>`<article class="za-repo">
    ${image ? `<img src="/portfolio/${image}.webp" loading="lazy" alt="">` : '<code>x402</code>'}
    <div><h3>${link(repo,name)}</h3><p>${body}</p>
    <div class="za-actions">${link(repo+'/commit/'+commit,t('My commit','我的提交','コミット')+' '+commit.slice(0,7))}
    ${['Xpense','Morning Tab'].includes(name) ? link(base+'work/'+name.toLowerCase().replace(' ','-')+'/',t('Case study','案例','開発事例')) : ''}</div></div></article>`).join('') + link(github,'@lessthanno · GitHub','za-btn')
}

function notes({ t, base, lang }) {
  const articles = lang==='ja' ? [
    ['usdc-units','0.1 USDC をウォレットに渡すなら何単位？','USDC'],
    ['react-retry','X-Agent で再試行した直後にスピナーが消えるのはなぜ？','React'],
    ['wallet-retry','Tavi のウォレット作成中に端末を替えたら？','Tavi'],
    ['x402-retry','AIエージェントがHTTP 402を受け取ったら、何回まで再送する？','x402']
  ] : [
    ['agent-security', t('How much should an AI agent be allowed to spend?', 'AI 能动用多少钱，谁来设上限？'),'2026.11.05'],
    ['personal-assistant',t('Who makes sure a paid subscription actually renews?', '钱扣了，订阅没续上，谁来跟进？'),'2026.10.15'],
    ['persistent-runtime',t('Can a team pick up yesterday’s work without starting over?', '昨天的任务，今天怎么接着做？'),'2026.09.16'],
    ['agentic-execution',t('The flight is booked. What if the hotel is full?', '机票订好了，酒店没房，AI 怎么补救？'),'2026.09.09'],
    ['xpense',t('What does a single AI request cost?', '每次调用 AI，实际花了多少钱？'),'2026.08.06']
  ]
  return heading(t('Product notes','产品手记','開発ノート')) +
    articles.map(([id,title,meta]) => link(base+'blog/#'+id,`<small>${meta}</small><span>${title}</span>`,'za-case')).join('') +
    link(base+'blog/',t('All posts','全部文章','記事一覧'),'za-btn')
}

function moments({ t }) {
  return heading(t('Out in the world','在现场，也在线上','登壇と公開の記録')) + [
    ['Open AGI '+t('Developer Day','开发者日','開発者デー'),t('The panel agenda lists me as Haozi, Tech Lead at X-Agent.', '在这场圆桌的议程上，我用的是 Haozi 这个名字，身份是 X-Agent 技术负责人。','パネルの登壇者欄には、X-AgentのテックリードとしてHaoziの名前で載っています。'),'https://luma.com/88etf2ms',t('Panel agenda','圆桌议程','プログラム')],
    ['XerpaAI',t('Our team introduced the people building XerpaAI and my role in product engineering.', '团队在 LinkedIn 上介绍了做 XerpaAI 的人，也提到了我的工作。','XerpaAIの開発メンバーと私の担当をチームが紹介しています。'),'https://www.linkedin.com/posts/xerpaai_ai-growth-agent-activity-7398653643513622528-R-Pj','LinkedIn'],
    ['Layntra v0.1.0',t('I released a way for Codex to read and edit Figma files.', '我发布了 Layntra，让 Codex 能读写 Figma 设计稿。','CodexでFigmaファイルを読み書きできるLayntraを公開しました。'),github+'/Layntra/releases/tag/v0.1.0','GitHub']
  ].map(([name,body,url,label]) => `<article class="za-event"><h3>${name}</h3><p>${body}</p>${link(url,label)}</article>`).join('')
}

function work({ t,base }) {
  return heading(t('Let’s work together','一起做点什么？','一緒に働きませんか'), t('I’m looking for a role building AI applications or Web3 payment tools in Shanghai, Shenzhen or Hong Kong. I also take on remote projects, including work with teams in Japan.', '我在上海、深圳和香港找 AI 应用或 Web3 支付方向的工作。也接远程项目，欢迎日本团队联系。','上海・深圳・香港でAIアプリやWeb3決済の仕事を探しています。日本のチームとのリモート案件も歓迎です。')) +
    `<div class="za-actions">${open('contact',t('Get in touch','联系我','連絡する'),'za-btn za-dark')}${link(base+'cv/',t('Résumé','个人简历','経歴を見る'),'za-btn')}</div>` +
    [
      ['fde',t('AI prototyping · FDE','AI 原型开发 · FDE','AIプロトタイプ開発 · FDE'),t('We pick one slow step with the people doing the work. I connect their tools and build a prototype they can test on a real task.', '和一线同事一起找出最耗时的一步，接入他们在用的工具，做出可以拿真实任务试用的原型。','現場の方と時間のかかる作業を一つ選び、普段のツールにつないで実務で試せる形にします。')],
      ['seo-geo',t('Search visibility · SEO & GEO','搜索与 AI 引用 · SEO / GEO','検索とAIでの引用 · SEO / GEO'),t('I test questions customers ask, improve the pages that answer them and check which sources search engines and AI assistants cite.', '拿客户会问的问题做测试，找到需要改进的页面。改完再用同样的问题，核对搜索引擎和 AI 引用的来源。','顧客が実際に尋ねる質問で検索し、回答に役立つページを改善します。同じ質問で再検証し、引用元の変化を確かめます。')]
    ].map(([slug,name,body])=>`<article class="za-service"><h3>${link(base+'services/'+slug+'/',name)}</h3><p>${body}</p></article>`).join('')
}

function contact({ t }) {
  return `<article class="za-paper">
    ${heading(t('Drop me a line.','写信给我吧','ご連絡はこちらから'),t('Send me a role you’re hiring for, or tell me what you’d like to build.', '可以直接发我职位链接，或者聊聊你想做的项目。','求人のリンクや、作ってみたいものについて、お気軽にお知らせください。'))}
    <div class="za-address"><a href="mailto:${email}">${icon('mail')}${email}</a>
    <button class="za-btn" type="button" data-za-copy aria-live="polite">${icon('copy')}${t('Copy','复制','コピー')}</button></div>
    ${link(linkedin,'LinkedIn')}
    <footer>Zihao Xiao</footer></article>`
}

const views = {about,products,lab,notes,moments,work,contact}

export function renderApp(id, ctx) {
  const t = i18n(ctx.lang)
  const root = document.createElement('section')
  root.className = 'za za-'+id
  root.lang = ctx.lang
  root.innerHTML = views[id]({ ...ctx, t })
  root.querySelectorAll('[data-za-open]').forEach(button => {
    const target = button.dataset.zaOpen
    button.onclick = () => target === 'tavi' ? ctx.tavi() : ctx.open(target)
  })
  const play = root.querySelector('.za-launch')
  if(play){
    const video = play.previousElementSibling
    video.addEventListener('ended',()=>{ video.controls=false;play.hidden=false })
    const label = play.innerHTML
    play.onclick = () => {
      play.innerHTML = label
      play.hidden=true
      video.controls=true
      video.play().catch(error=>{
        play.hidden=false
        video.controls=false
        if(error.name!=='AbortError')play.textContent=i18n(ctx.lang)('Retry video','重新播放','再生を再試行')
      })
    }
  }
  const copy = root.querySelector('[data-za-copy]')
  if (copy) {
    const initial = copy.innerHTML
    let timer
    copy.onclick = async () => {
      clearTimeout(timer)
      try {
        await navigator.clipboard.writeText(email)
        document.dispatchEvent(new Event('portfolio-email-copied'))
        copy.innerHTML = icon('check')+t('Copied','已复制','コピー済み')
      } catch {
        const range = document.createRange()
        range.selectNodeContents(root.querySelector('[href^="mailto:"]'))
        const selection = window.getSelection()
        selection.removeAllRanges()
        selection.addRange(range)
        copy.textContent = t('Copy manually','请手动复制','手動でコピー')
      }
      timer = setTimeout(() => { copy.innerHTML = initial }, 2400)
    }
  }
  return root
}
