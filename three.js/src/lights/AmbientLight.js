import { Light } from './Light.js'

/**
 * @author mrdoob / http://mrdoob.com/
 */

class AmbientLight extends Light {
  type = 'AmbientLight'
  isAmbientLight = true
  constructor(color, intensity) {
    super(color, intensity)

    this.castShadow = undefined
  }
}

export { AmbientLight }
