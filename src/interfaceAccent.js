export const key='autoschema3d-interface-accent-v1',fallback='#e40920'
export const valid=value=>/^#[0-9a-f]{6}$/i.test(value||'')
export function saved(){try{const value=localStorage.getItem(key);return valid(value)?value:fallback}catch{return fallback}}
export function apply(value,save=true){
  if(!valid(value))return
  const root=document.documentElement
  root.style.setProperty('--interface-accent',value)
  const rgb=[1,3,5].map(i=>parseInt(value.slice(i,i+2),16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4)
  root.style.setProperty('--interface-on-accent',rgb[0]*.2126+rgb[1]*.7152+rgb[2]*.0722>.179?'#000000':'#ffffff')
  // Keep accent-colored text readable against the white interface. Filled controls retain the exact color.
  const luminance=rgb[0]*.2126+rgb[1]*.7152+rgb[2]*.0722
  const channels=[1,3,5].map(i=>parseInt(value.slice(i,i+2),16))
  const lightness=rgb=>rgb.map(x=>x/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4).reduce((v,x,i)=>v+x*[.2126,.7152,.0722][i],0)
  const hex=rgb=>'#'+rgb.map(x=>x.toString(16).padStart(2,'0')).join('')
  let low=0,high=1
  for(let i=0;i<12;i++){const mid=(low+high)/2;if(lightness(channels.map(x=>Math.floor(x*mid)))<=.183)low=mid;else high=mid}
  const text=luminance<=.183?value:hex(channels.map(x=>Math.floor(x*low)))
  const hover=channels.map(x=>Math.round(x*.88))
  root.style.setProperty('--interface-hover',hex(hover))
  root.style.setProperty('--interface-on-hover',lightness(hover)>.179?'#000000':'#ffffff')
  root.style.setProperty('--interface-text-accent',text)
  if(save)try{localStorage.setItem(key,value)}catch{}
}
