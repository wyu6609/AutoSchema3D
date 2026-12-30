import {mechanicalViewer} from './cars/mechanicalViewer.js'
import {u9Body,u9Panels} from './cars/u9Body.js'
import {u9Motors,u9Chassis} from './cars/u9Mechanical.js'

export function loadCar(studio){
  return mechanicalViewer(studio,{id:'u9',motor:u9Motors,chassis:u9Chassis,exterior:u9Body,panels:u9Panels,
    tourSpans:{battery:3.4,hybrid:4.1,gearbox:4.25,drive:4.25,brakes:4.55,charging:1.6},
    chapters:['all','battery','hybrid','gearbox','drive','suspension','brakes','charging','all']})
}
