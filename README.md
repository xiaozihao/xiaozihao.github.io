# Zihao Xiao · 肖子浩

[Zihao Xiao (Haozi) · 肖子浩](https://xiaozihao.github.io/) · AI Agent Tech Lead · [@lessthanno](https://github.com/lessthanno)

I lead a product and engineering team of about 20. I built X-Agent’s preview and publishing UI and designed source recovery so customers can keep editing saved apps after a sandbox expires. I led the Telegram Mini App and wallet integration for Tavi. Customers can compare quotes in chat, with a separate decision to authorize a trade.

I’m open to AI Engineer, AI Agent Engineer, AI Product Engineer and Web3 Engineer roles in Shanghai, Shenzhen and Hong Kong. [My CV](https://xiaozihao.github.io/cv/#roles) links each role to a project. For example, I [implemented HTTP 402 retries](https://github.com/xagentAI/xpense/commit/c382908a06f78ad359ea2035a0d5f9f107479ed1) in our team’s Xpense payments SDK.

I also welcome remote collaboration with teams in Japan, [Forward Deployed Engineer projects](https://xiaozihao.github.io/services/fde/) and [technical SEO and GEO growth work](https://xiaozihao.github.io/services/seo-geo/).

| Language | Portfolio | Writing | CV & PDF |
| --- | --- | --- | --- |
| English | [Profile](https://xiaozihao.github.io/) | [Writing](https://xiaozihao.github.io/blog/) | [CV](https://xiaozihao.github.io/cv/) · [Résumé PDF](https://xiaozihao.github.io/resume.pdf) |
| 中文 | [个人主页](https://xiaozihao.github.io/zh/) | [技术博客](https://xiaozihao.github.io/zh/blog/) | [在线简历](https://xiaozihao.github.io/zh/cv/) · [简历 PDF](https://xiaozihao.github.io/zh/resume.pdf) |
| 日本語 | [プロフィール](https://xiaozihao.github.io/ja/) | [技術ブログ](https://xiaozihao.github.io/ja/blog/) | [職務経歴書](https://xiaozihao.github.io/ja/cv/) · [PDF](https://xiaozihao.github.io/ja/resume.pdf) |

## Engineering case studies

| Language | App recovery | Telegram wallet | Editorial workflow | MCP testing | x402 payments |
| --- | --- | --- | --- | --- | --- |
| English | [X-Agent](https://xiaozihao.github.io/work/x-agent/) | [Tavi](https://xiaozihao.github.io/work/tavi/) | [XerpaAI](https://xiaozihao.github.io/work/xerpaai/) | [Morning Tab](https://xiaozihao.github.io/work/morning-tab/) | [Xpense](https://xiaozihao.github.io/work/xpense/) |
| 中文 | [X-Agent](https://xiaozihao.github.io/zh/work/x-agent/) | [Tavi](https://xiaozihao.github.io/zh/work/tavi/) | [XerpaAI](https://xiaozihao.github.io/zh/work/xerpaai/) | [Morning Tab](https://xiaozihao.github.io/zh/work/morning-tab/) | [Xpense](https://xiaozihao.github.io/zh/work/xpense/) |
| 日本語 | [X-Agent](https://xiaozihao.github.io/ja/work/x-agent/) | [Tavi](https://xiaozihao.github.io/ja/work/tavi/) | [XerpaAI](https://xiaozihao.github.io/ja/work/xerpaai/) | [Morning Tab](https://xiaozihao.github.io/ja/work/morning-tab/) | [Xpense](https://xiaozihao.github.io/ja/work/xpense/) |

GitHub Pages serves this static site from the repository root. To preview locally, run `python3 -m http.server 8000` and visit http://localhost:8000/.

The three languages share `site.css`, `blog/filter.js` and `social.js`. Keep article IDs stable when editing translations so shared links and language switching continue to work. Activity entries reflect dated public posts and repositories and are maintained manually.

## CV and recruiter chat

See the roles and supporting work in [English](https://xiaozihao.github.io/cv/#roles), [中文](https://xiaozihao.github.io/zh/cv/#roles) or [日本語](https://xiaozihao.github.io/ja/cv/#roles). The [interview link](https://xiaozihao.github.io/#ask) opens the chat immediately. Each CV also supports the same fragment.

Questions are processed in the browser. The router resolves product names and follow-ups, combines explicit topic rules with a multilingual nearest-neighbour classifier, and retrieves reviewed passages and links from `portfolio/chat/`. If a compatible browser language model is already available, it can classify unfamiliar English and Japanese questions into a fixed set of topic IDs. The site never initiates a model download and does not use a hosted chat API. Answers are assembled from the public materials. Unknowns and personal terms can be discussed by email. No question, chat transcript or visitor profile is stored on the site or sent to Zihao.

When updating a role, check all three CVs, the PDF and both `profile.js` and `projects.js` in the chat module. Run `node _tests/interview.mjs` with Node 24 or newer for the conversation checks.

Run `python3 _tests/discovery.py` from the site root to check the role links, case studies, code evidence, profile metadata and sitemaps. After publishing, add `--live` to compare the public files with this copy. Search indexing and citation require separate checks.

## Design and sources

[Digital Anqi](https://digitalanqi.com/#stages) inspired the original draggable product windows. The site restores the violet and gold mecha cover, with a local ASCII lens. The homepage links each business outcome to a project decision. The public funding and user figures belong to the named projects.

The 13-second X-Agent clip is an edited, accelerated excerpt of the public trial. It shows a historical example, not live prices or a benchmark. The demo opens with sound off. Use Escape to return to the page. On larger screens, drag a title bar to rearrange previews and use Reset to restore the layout. Small screens use a fixed grid. All examples and story links are accessible without dragging.

The galleries use actual product interfaces. Select a preview to enlarge it, then use the arrow keys or buttons to browse. The examples document the products at the time of capture.

- X-Agent shows the public trial demo and the prompt shown in [the team’s article](https://xagentai.medium.com/your-ai-agent-says-done-how-do-you-know-89bf76b341b6).
- [Tavi](https://testapp.xagt.ai/) shows an example quote awaiting approval. Balances and prices are illustrative.
- XerpaAI screens come from the January 2026 [product guide](https://medium.com/@XerpaAI/how-to-use-xerpaai-7325f84b3575) and [workspace update](https://medium.com/@XerpaAI/creative-labs-weekly-product-update-29e8bb0e322b).
- UXLINK screens show [Discover](https://dapp.uxlink.io/discover) and the closed [Season 9 campaign](https://dapp.uxlink.io/season9).

Artwork credits for earlier versions and the current project assets follow.

- Caspar David Friedrich, [Wanderer above the Sea of Fog](https://commons.wikimedia.org/wiki/File:Caspar_David_Friedrich_-_Wanderer_above_the_sea_of_fog.jpg)
- Johannes Vermeer, [The Geographer](https://commons.wikimedia.org/wiki/File:Jan_Vermeer_-_The_Geographer.JPG)
- Katsushika Hokusai, [The Great Wave off Kanagawa](https://commons.wikimedia.org/wiki/File:Great_Wave_off_Kanagawa2.jpg)
- Project previews from [Layntra](https://github.com/lessthanno/Layntra), [Morning Tab](https://github.com/lessthanno/codex-morning-tab) and [Engram Agent](https://github.com/lessthanno/engram-agent)
- [Inter Tight](https://fonts.google.com/specimen/Inter+Tight) under the [SIL Open Font License](portfolio/inter-tight-OFL.txt)
