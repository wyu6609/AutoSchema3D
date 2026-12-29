import {loadDirectoryCar} from './directory/engineering.js'
import {importedCivic} from './directory/civicImported.js'

export async function loadCar(studio){
  const body=await importedCivic()
  try{
    const car=await loadDirectoryCar(studio,'civic',body.exterior)
    return {...car,dispose(){car.dispose();body.dispose()}}
  }catch(error){
    body.dispose()
    throw error
  }
}
