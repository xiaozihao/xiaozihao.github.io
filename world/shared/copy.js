export const lang=document.documentElement.lang.slice(0,2)
export const base=lang==='en'?'/':'/'+lang+'/'
export const t=(en,zh,ja)=>({en,zh,ja})[lang]
export const names={
 about:t('About me','关于我','自己紹介'),ask:t('Ask Zihao','问问子浩','質問する'),
 products:t('Products','产品案例','プロダクト'),lab:t('Lab','开源实验室','開発ラボ'),
 notes:t('Writing','技术随笔','技術記事'),moments:t('Moments','动态','活動記録'),
 work:t('Work with me','一起合作','協業の相談'),contact:t('Contact','联系我','連絡先'),
 tavi:'Tavi',cv:t('Résumé','简历','経歴書'),desk:t('My desk','回到书桌','デスクに戻る'),
 desktop:t('Home','主屏幕','ホーム'),hello:t('hi, i’m zihao.','嗨，我是子浩。','こんにちは、子浩です。'),
 role:t('AI Agent Tech Lead · Web3','AI Agent 技术负责人 · Web3','AIエージェント開発テックリード'),
 explore:t('Click my laptop or scroll to explore','点开电脑，或向下滚动探索','PC をクリック、またはスクロール'),
 swipe:t('Tap my phone or swipe up','轻点手机，或向上滑动','スマホをタップ、または上にスワイプ'),
 close:t('Close','关闭','閉じる'),min:t('Minimize','最小化','最小化'),max:t('Toggle full screen','切换全屏','全画面切替'),
 language:t('Language','语言','言語'), back:t('Back','返回','戻る'),
 coffee:t('Coffee chat?','喝杯咖啡？','お茶しませんか？'),wallet:t('Wallet · Xpense','钱包 · Xpense','ウォレット · Xpense'),
 photo:t('Turn the photo over','翻看照片','写真を裏返す'),
 cvFile:t('Résumé.pdf','简历.pdf','経歴書.pdf'),folder:t('Projects','项目','制作実績'),
 available:t('Open to work & collaborations','求职中，也聊合作','転職・協業のご相談歓迎')
}
export const apps=['about','ask','products','lab','notes','moments','work','contact']
export const mail='mailto:xiaozihao92@gmail.com'
export const gh='https://github.com/lessthanno', li='https://www.linkedin.com/in/zihao-xiao-59385810a/'
