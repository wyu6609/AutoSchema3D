import {createContext,useContext,useMemo} from 'react'
import {langCode} from './languageOptions.js'

// Speech routes distinguish Mandarin and Cantonese. The interface uses
// Simplified Chinese for both, without changing the selected track.
export const LanguageContext=createContext('en')
export const uiLocale=lang=>lang==='zh'?'zh-Hans':Object.hasOwn(langCode,lang)?langCode[lang]:'en'

const columns={'zh-Hans':0,hi:1,'bn-BD':2}
export function translator(strings,lang){
  const column=columns[uiLocale(lang)]
  return (key,values)=>{
    const text=column!=null && Object.hasOwn(strings,key)?strings[key][column]??key:key
    if(!values||typeof text!=='string')return text
    return text.replace(/\{(\w+)\}/g,(token,name)=>Object.hasOwn(values,name)?values[name]:token)
  }
}
export function useText(strings,override){
  const context=useContext(LanguageContext)
  const code=override??context
  return useMemo(()=>translator(strings,code),[strings,code])
}
