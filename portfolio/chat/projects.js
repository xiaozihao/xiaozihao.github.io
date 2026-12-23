export default {
  "x-agent": {
    "overview": [
      "X-Agent turns a plain-language request into a working app. The agent writes and runs the code. Users can try the app, make changes and publish it from the editor.",
      "X-Agent 让用户用自然语言搭建应用。用户描述需求，Agent 生成并运行代码。用户可以在编辑器里试用、修改，确认后再发布。",
      "X-Agentでは、作りたいアプリを言葉で伝えると、AIエージェントがコードを生成して実行します。利用者はエディタで動作を確かめ、修正してから公開できます。"
    ],
    "tech": [
      "An X-Agent app can outlast the temporary E2B sandbox that runs it. Zihao designed a way to restore the source code from a saved version so users can keep editing after the sandbox shuts down. The workflow uses checkpoints and version checks, with a recovery action in the UI after a failed run.",
      "X-Agent 用来运行应用的 E2B 沙箱可能在用户下次打开应用前就被回收。肖子浩设计了源码恢复方案，让用户能从已保存的版本接着改。他把检查点和版本校验接入流程，执行失败时，界面会反馈出错状态并提供恢复入口。",
      "X-Agentでアプリを動かすE2Bのサンドボックスは、次に開くまでに停止していることがあります。肖子浩さんは、保存済みのバージョンからソースコードを復元し、編集を再開できる仕組みを設計しました。チェックポイントとバージョン照合を組み合わせ、失敗時には画面から復元を選べるようにしました。"
    ],
    "role": [
      "As Tech Lead at Silu Zhilian, Zihao led the team that built X-Agent’s app editor. Users can generate, test and publish an app in one place. Zihao wrote the preview and publishing interfaces and designed how the agent finds skills and connects to MCP tools.",
      "肖子浩在丝路智联担任 Tech Lead，带队开发了 X-Agent 编辑器。用户可以在里面生成、试用和发布应用。他编写了预览和发布的核心界面，也设计了 Skills 检索和 MCP 工具绑定机制。",
      "肖子浩さんはSilu ZhilianのTech Leadとして、X-Agentでアプリを生成し、プレビューを経て公開するまでの開発を率いました。プレビューと公開の画面を実装し、Skillsの検索とMCPツールの紐付けも設計しました。"
    ],
    "impact": [
      "Customers can test, revise and publish their own changes in X-Agent without waiting for engineering each time. Zihao designed recovery from saved source, so even after an E2B sandbox expires, customers can continue without starting over.",
      "X-Agent 让客户自己改应用、试用和发布，减少每次改动都要找研发排期的等待。肖子浩设计了从已保存源码恢复的方案，E2B 沙箱到期后客户也能接着改。",
      "X-Agent では利用者が自分で修正、確認、公開まで進められます。変更のたびに開発者を待つ必要がありません。肖子浩が設計したソース復元により、E2B の環境が終了しても保存済みの版から再開できます。"
    ]
  },
  "tavi": {
    "overview": [
      "Tavi is a personal AI assistant for people who want to delegate tasks in a messaging app. Users can give it instructions in Telegram and manage the assistant on the web.",
      "Tavi 是一款个人 AI 助理。用户可以在 Telegram 里交代任务，在网页端管理自己的助理。",
      "Taviは、普段のメッセージアプリから仕事を依頼できる個人向けAIアシスタントです。Telegramで指示を出し、Web上でアシスタントを管理できます。"
    ],
    "tech": [
      "Tavi separates asking for a quote in chat from approving a swap. In the demo, it checks the balance and shows a quote, then waits for the user to decide on a separate confirmation screen.",
      "Tavi 把聊天里的询价和交易授权分成两步。演示里，用户问“能换到多少？”，Tavi 查余额、显示报价后就停下来，等用户在确认页决定是否继续。",
      "Taviは、チャットでの見積もり依頼と取引の承認を分けています。デモでは残高を確認して見積もりを提示し、確認画面でユーザーが判断するのを待ちます。"
    ],
    "role": [
      "As Tech Lead at Silu Zhilian, Zihao led the team that shipped Tavi’s Telegram integration, Mini App, account and wallet features. The team connected requests in chat to a separate approval screen.",
      "肖子浩在丝路智联担任 Tech Lead，带队交付了 Tavi 的 Telegram 接入、Mini App、账户和钱包功能。团队把聊天里的任务请求和后续的确认页面串联起来。",
      "肖子浩さんはSilu ZhilianのTech Leadとして、TaviのTelegram連携、Mini App、アカウント、ウォレット機能の開発を率いました。チームはチャットでの依頼から確認画面に進めるようにしました。"
    ],
    "impact": [
      "Tavi lets customers compare swap quotes in Telegram without switching to a separate wallet just to check a price. Zihao led the wallet integration. A quote alone cannot authorize a trade. The customer must approve it in the Mini App.",
      "肖子浩带队打通 Tavi 的 Telegram、Mini App 和钱包。用户在对话里就能比较报价，省去为了询价来回切换应用的步骤。询价不会触发交易，真正兑换时必须在 Mini App 单独确认。",
      "肖子浩は Tavi のウォレット連携を主導しました。利用者は価格を調べるたびにアプリを切り替えず、Telegram で見積もりを比較できます。取引には Mini App で本人の承認が必要です。"
    ]
  },
  "xerpaai": {
    "overview": [
      "XerpaAI helps marketing teams create content to attract customers. Editors can give several models the same brief, compare drafts side by side and choose which one to publish.",
      "XerpaAI 帮企业营销团队创作内容、吸引客户。编辑可以把同一份需求交给多个模型，并排比较不同的稿件，再决定发布哪一篇。",
      "XerpaAIは、企業のマーケティングチームがコンテンツを通じて顧客を獲得するためのツールです。編集者は複数のモデルに同じ条件で執筆を依頼し、原稿を並べて比較してから公開する一本を選べます。"
    ],
    "tech": [
      "XerpaAI needed to support several models, tool calls and streaming responses in the same editorial workflow. Zihao led the design of a layered architecture for skills and coordinated the team’s work on those integrations. The three skill layers connect distribution channels, scheduling and sandbox execution.",
      "XerpaAI 要在同一套内容创作流程里支持多种模型、工具调用和流式回复。肖子浩主导了 Skills 的分层设计，组织团队完成各项接入。这套三层 Skills 架构把渠道接入、调度和沙箱执行串了起来。",
      "XerpaAIでは、一連の編集作業の中で複数のモデル、ツール呼び出し、回答のストリーミングに対応する必要がありました。肖子浩さんはSkillsの階層設計を主導し、チームを率いて各機能を組み込みました。Skillsを3層に分け、チャネル接続、スケジューリング、サンドボックス実行を連携させました。"
    ],
    "role": [
      "From May 2025 to March 2026, Zihao led XerpaAI development as Tech Lead at Silu Zhilian. He designed a process editors could use for each campaign, from choosing a topic and comparing drafts to distribution and performance analysis. He led the team that built a data analysis system to track keywords and content rankings. Editors use those results and reader feedback to choose their next topic.",
      "2025 年 5 月至 2026 年 3 月，肖子浩以丝路智联 Tech Lead 的身份负责 XerpaAI 研发。他把编辑每次都要做的选题、写稿、比稿、分发和效果分析，设计成一套可以反复使用的流程，带队接入模型和工具。他还带队搭建了增长数据分析系统，跟踪关键词和内容排名，让编辑结合读者反馈安排下一轮选题。",
      "肖子浩さんは2025年5月から2026年3月まで、Silu ZhilianのTech LeadとしてXerpaAIの開発を率いました。編集者が企画ごとに繰り返すテーマ選定、執筆、原稿比較、配信、効果分析を一つの流れにまとめ、モデルとツールの連携をチームで進めました。キーワードと記事の順位を追跡するデータ分析システムの開発も率い、編集者が読者の反応を次の企画に生かせるようにしました。"
    ],
    "impact": [
      "XerpaAI lets marketers see how readers responded to published content and use that feedback to plan the next piece. XerpaAI raised $6 million in seed funding.",
      "营销团队可以用 XerpaAI 查看文章发布后的读者反应，据此安排下一次选题。XerpaAI 项目获得了 600 万美元种子轮融资。",
      "XerpaAIでは、マーケティング担当者が配信後の読者の反応を確認し、次の企画に生かせます。XerpaAIはシードラウンドで600万米ドルを調達しました。"
    ]
  },
  "uxlink": {
    "overview": [
      "UXLINK is a SocialFi platform. A friend’s invitation creates a two-way connection, so a community can recognize referrals and reward contributions. Members can collect NFTs and stake tokens through a multichain wallet tied to one account. UXLINK reported that registrations grew from 15 million to 40 million.",
      "UXLINK 是一个 SocialFi 平台。好友邀请形成双向社交关系，社群可以追踪谁推荐了新成员，按贡献发放激励。新成员用统一账户就能使用多链钱包、领取 NFT 和参与质押。项目方披露，注册用户从 1,500 万增至 4,000 万。",
      "UXLINK は友人の紹介で広がる SocialFi プラットフォームです。招待を双方向の関係として記録し、貢献したメンバーに報酬を配れます。参加者は一つのアカウントでマルチチェーンウォレットを使い、NFT を受け取ったりステーキングしたりできます。運営元の発表では、登録者は 1,500 万人から 4,000 万人に増えました。"
    ],
    "tech": [
      "The key design decision was to make invitations reusable. A two-way social graph records the relationship between referrer and invitee. Communities can use it for attribution and incentives. Unified accounts let the same members access a multichain wallet, claim NFTs and stake tokens.",
      "关键设计是让邀请关系可以反复使用。邀请人和受邀人建立双向连接，形成社交图谱。社群能用这张图追踪推荐来源、识别贡献者并发放激励。统一账户把同一个人的社交身份和多链钱包关联起来，领取 NFT 和质押也能沿用这个账户。",
      "招待を一度きりのイベントで終わらせず、紹介者と参加者の双方向の関係として記録した点です。コミュニティはこのソーシャルグラフから紹介元を特定し、貢献に応じて報酬を配れます。参加者は同じアカウントでウォレットを使い、NFT の受け取りやステーキングまで進めます。"
    ],
    "role": [
      "Zihao led product and engineering for UXLINK and co-wrote its white paper. His team made friend referrals traceable through a social graph, so communities could reward the people who brought in new members. The team also shipped unified accounts, multichain wallets, NFTs and staking.",
      "肖子浩负责 UXLINK 的产品与研发，参与撰写白皮书。他带队把好友邀请和双向社交关系做成社交图谱，解决社群拉新后难以追踪推荐来源、奖励贡献者的问题。同时带队交付统一账户、多链钱包、NFT 和质押功能，让新成员进群后能继续参与链上业务。",
      "肖子浩は UXLINK の企画と開発を統括し、ホワイトペーパーを共同執筆しました。友人紹介を双方向の関係として記録し、誰の紹介で参加者が増えたかを把握して報酬を配る仕組みを開発しました。チームを率いて統合アカウント、マルチチェーンウォレット、NFT、ステーキングも提供しました。"
    ],
    "impact": [
      "UXLINK reported growth from 15 million to 40 million registered users and from 100+ to 300+ ecosystem partners. The project raised $15 million. OKX, Bybit, Upbit and Bithumb listed UXLINK. The token’s fully diluted valuation (FDV) once exceeded $1 billion.",
      "据 UXLINK 披露，注册用户从 1,500 万增至 4,000 万，生态合作伙伴从 100 多家增至 300 多家。 项目累计融资 1,500 万美元。代币上线 OKX、Bybit、Upbit 和 Bithumb，完全稀释估值（FDV）曾超 10 亿美元。",
      "UXLINK の発表によると、登録者は1,500 万人から 4,000 万人に増え、提携先は100 社超から 300 社超に拡大しました。 累計調達額は 1,500 万米ドル。トークンは OKX、Bybit、Upbit、Bithumb に上場し、完全希薄化後評価額（FDV）は一時 10 億米ドルを超えました。"
    ],
    "vote": [
      "Staked balances can change while a UXLINK vote is open. Zihao implemented a snapshot rule that calculates every voter’s voting power from the balance at the same designated block.",
      "UXLINK 的投票期间，成员的质押余额可能一直在变。肖子浩实现了指定区块快照策略，用同一个区块对应的质押余额计算每个人的投票权。",
      "UXLINKでは投票期間中もステーキング残高が変動します。肖子浩さんは、指定したブロック時点の残高を記録し、全員の投票権を同じ時点のデータで計算する仕組みを実装しました。"
    ]
  }
}
