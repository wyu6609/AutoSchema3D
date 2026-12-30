import {mechanicalViewer} from './mechanicalViewer.js'
import {collectionSystems} from './collectionSystems.js'
import {stockExterior} from './stockExterior.js'
import {tourChapters,tourSpans} from './decemberTour.js'

export function loadCollection(studio,id){
  return mechanicalViewer(studio,{id,...collectionSystems(id),
    exterior:stockExterior,chapters:tourChapters(id),tourSpans:tourSpans(id),
    rearSuspensionView:!['gt86','velostern'].includes(id)})
}
