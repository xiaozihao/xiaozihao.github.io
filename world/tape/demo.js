import {base,t,lang} from '../shared/copy.js'
import {renderChat} from '../conversation/chat.js?v=interaction1'

export function startDemo(index,open){
 const view=document.createElement('section')
 view.className='tryout'
 const slug=['x-agent','tavi','xpense'][index]
 const link=`<a class="proof" href="${base}work/${slug}/">${t('Read my case study','阅读我的项目复盘','開発事例を読む')} ↗</a>`
 if(index===1){
  const chat=renderChat('tavi',{base,lang,portrait:'/assets/avatar.jpg',open})
  view.classList.add('with-chat')
  view.append(chat)
  view.insertAdjacentHTML('beforeend',link)
  view.dispose=()=>chat.dispose()
  return view
 }
 const demo=t('Sample data','模拟数据','サンプルデータ')
 if(index===0){
  const actions=[t('Restore saved version','恢复保存的版本','保存版を復元'),t('Add a trend chart','加一张趋势图','推移グラフを追加'),t('Start over','再试一次','もう一度')]
  const captions=[t('The session ended yesterday. The source was saved.','昨天的运行环境已关闭，源码已保存。','昨日の実行環境は終了しました。ソースは保存済みです。'),t('Your dashboard is back. What would you change?','看板回来了。还想改什么？','ダッシュボードを復元しました。'),t('The preview now shows a week of orders.','预览已更新，能看到一周的订单趋势了。','プレビューに一週間の注文の推移が表示されました。')]
  const orders=[6,13,9,20,16,22,31]
  view.innerHTML=`<h2>${t('Pick up where you left off','从昨天停下的地方继续','昨日の続きから')}</h2><p aria-live="polite"></p>
  <div class="report"><small>${t('Weekly orders','本周订单','今週の注文')} · ${demo}</small>
  <b></b><div class="empty"><svg viewBox="0 0 60 48" aria-hidden="true"><path d="M3 40V8q0-5 5-5h15l7 6h22q5 0 5 5v26Z" fill="currentColor"/><rect x="7" y="12" width="46" height="24" fill="white" rx="2"/><path d="M1 17h58l-2 24q0 4-5 4H8q-5 0-5-4Z" fill="#73acf9"/></svg><span></span></div><div class="chart" aria-hidden="true">${orders.map(n=>`<i style="--val:${n*3}%"></i>`).join('')}</div></div>
  <button class="do"></button>${link}`
  let i=0
  const button=view.querySelector('button')
  function paint(){
   view.querySelector('p').textContent=captions[i]
   view.querySelector('.report b').textContent=i?orders.reduce((a,b)=>a+b,0):'—'
   view.querySelector('.empty').hidden=i===2
   view.querySelector('.empty span').textContent=i?t('Preview a weekly trend','可以在这里添加趋势图','推移グラフを追加できます'):t('Saved yesterday','昨天保存的版本','昨日の保存版')
   view.querySelector('.report').classList.toggle('waiting',i===1)
   view.querySelector('.chart').classList.toggle('draw',i===2)
   button.textContent=actions[i]
  }
  button.onclick=()=>{i=(i+1)%3;paint()}
  paint()
 }else{
  const retry=t('Retry once','重试一次','一度のみ再試行')
  const stop=t('Stop','停止','停止')
  view.innerHTML=`<h2>${t('The tool asked for payment.','工具要求付费，怎么办？','ツールから支払い要求が来たら？')}</h2>
  <p>${t('Compare two requests. Neither moves money.','比较两条模拟请求，全程不扣款。','模擬リクエストを比較します。課金はありません。')}</p>
  <div class="pair"><button>${t('No proof','没有凭证','証明なし')}</button><button>${t('With proof','已有凭证','証明あり')}</button></div><pre aria-live="polite"></pre>${link}`
  const buttons=[...view.querySelectorAll('button')]
  buttons.forEach((button,i)=>button.onclick=()=>{
   buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===button)))
   view.querySelector('pre').textContent='HTTP 402\n'+(i?retry+'\nHTTP 402\n':'')+'→ '+stop
  })
  buttons[0].click()
 }
 return view
}
