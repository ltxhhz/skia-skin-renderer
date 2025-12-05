import { Material } from './Material.js'
import { Color } from '../math/Color.js'
import { Texture } from '../textures/Texture.js'

/**
 * @author alteredq / http://alteredqualia.com/
 *
 * parameters = {
 *  color: <hex>,
 *  map: new THREE.Texture( <Image> ),
 *  rotation: <float>,
 *  sizeAttenuation: <bool>
 * }
 */

class SpriteMaterial extends Material {
  isSpriteMaterial = true
  type = 'SpriteMaterial'
  color = new Color(0xffffff)
  /** @type {Texture} */
  map = null

  rotation = 0

  sizeAttenuation = true

  lights = false
  transparent = true
  constructor(parameters) {
    super()

    this.setValues(parameters)
  }
  copy(source) {
    super.copy(source)

    this.color.copy(source.color)
    this.map = source.map

    this.rotation = source.rotation

    this.sizeAttenuation = source.sizeAttenuation

    return this
  }
}

export { SpriteMaterial }
