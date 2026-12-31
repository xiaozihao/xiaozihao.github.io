const menus=[...document.querySelectorAll('.sky-nav details')]
function closeMenus(except){for(const m of menus)if(m!==except)m.open=false}
for(const m of menus) {
 m.addEventListener('toggle',()=>{
  if(!m.open)return
  closeMenus(m)
  if(m.matches('.locale')&&!document.body.classList.contains('legacy'))for(const a of m.querySelectorAll('a')){
   a.search=location.search
   a.hash=location.hash
  }
 })
 m.addEventListener('focusout',e=>{if(e.relatedTarget&&!m.contains(e.relatedTarget))m.open=false})
 m.addEventListener('keydown',e=>{if(e.key==='Escape'){m.open=false;m.querySelector('summary').focus()}})
}
document.addEventListener('click',event=>{if(!event.target.closest('details')||event.target.closest('a'))closeMenus()})
addEventListener('pageshow',event=>{if(event.persisted)closeMenus()})
