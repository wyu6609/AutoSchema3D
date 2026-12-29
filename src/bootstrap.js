// Resolve the directory before pushState changes a relative Pages <base>.
const root=new URL('.',document.baseURI)
document.querySelector('base').href=root.href
const home=location.pathname===root.pathname || location.pathname===root.pathname+'index.html'

if(home)document.getElementById('intro').hidden=true

;(home?import('./home.jsx'):import('./main.jsx')).catch(error=>{
  console.error(error)
  const intro=document.getElementById('intro')
  if(!intro)return
  intro.hidden=false
  intro.querySelector('progress')?.remove()
  intro.querySelector('b')?.remove()
  intro.querySelector('[role=status]').textContent='Unable to load. Check your connection.'
  const retry=document.createElement('button')
  retry.textContent='Retry'
  retry.onclick=()=>location.reload()
  intro.querySelector('.loadInfo').append(retry)
})
