import {loadDirectoryCar} from './directory/engineering.js'
import {stockExterior} from './cars/stockExterior.js'

// Fit the supplied shell and cabin around the SE's existing FWD drivetrain.
export const loadCar=studio=>loadDirectoryCar(studio,'santafe',stockExterior)
