import {loadDirectoryCar} from './directory/engineering.js'
import {stockExterior} from './cars/stockExterior.js'

// The VB shell and cabin share their original door and seat mountings.
// Keep the WRX boxer, centre differential and operating rig.
export const loadCar=studio=>loadDirectoryCar(studio,'wrx',stockExterior)
