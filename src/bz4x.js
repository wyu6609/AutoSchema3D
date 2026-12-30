import {batteryCar} from './cars/batteryCar.js'
import {bz4xPower} from './cars/toyotaElectricDrive.js'
import {bz4xEnds} from './cars/bz4xEnds.js'

// US Limited AWD, standard ride height, 235/50R20 on both axles.
export const dimensions={wheelbase:2.85,front:.915,rear:.925,width:1.86,height:1.65,
  track:[1.6,1.61],tire:[.3715,.3715],tread:[.235,.235],clearance:.205,dual:true,coils:true,
  port:[-1.043,.811,.894],color:0xf2f1ec,suv:true}
export const loadCar=studio=>batteryCar(studio,'bz4x',dimensions,bz4xEnds,bz4xPower)
