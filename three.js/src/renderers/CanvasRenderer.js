import { AdditiveBlending, FaceColors, MirroredRepeatWrapping, MultiplyBlending, NormalBlending, RepeatWrapping, SphericalReflectionMapping, SubtractiveBlending, UVMapping, VertexColors } from '../constants'
import { Box2 } from '../math/Box2'
import { Color } from '../math/Color'
import { Matrix3 } from '../math/Matrix3'
import { Vector3 } from '../math/Vector3'
import { CompressedTexture } from '../textures/CompressedTexture'
import { DataTexture } from '../textures/DataTexture'
import { Projector, RenderableFace, RenderableLine, RenderableSprite } from './Projector'
import { Canvas } from 'skia-canvas'

export class CanvasRenderer {
  _renderData;
  _elements;
  _lights
  _projector = new Projector()
  /** @type {Canvas} */
  _canvas
  _canvasWidth = 0
  _canvasHeight = 0
  _canvasWidthHalf = 0
  _canvasHeightHalf = 0
  _viewportX = 0
  _viewportY = 0
  _viewportWidth = 0
  _viewportHeight =0
  _pixelRatio = 1
  /** @type {import('skia-canvas').CanvasRenderingContext2D} */
  _context
  _clearColor = new Color(0x000000)
  _clearAlpha = 0
  _contextGlobalAlpha = 1
  _contextGlobalCompositeOperation = 0
  _contextStrokeStyle = null
  _contextFillStyle = null
  _contextLineWidth = null
  _contextLineCap = null
  _contextLineJoin = null
  _contextLineDash = []
  _v1
  _v2
  _v3
  _v1x
  _v1y
  _v2x
  _v2y
  _v3x
  _v3y
  _color = new Color()
  _diffuseColor = new Color()
  _emissiveColor = new Color()
  _lightColor = new Color()
  _patterns = {}
  _uvs
  _uv1x
  _uv1y
  _uv2x
  _uv2y
  _uv3x
  _uv3y
  _clipBox = new Box2()
  _clearBox = new Box2()
  _elemBox = new Box2()
  _ambientLight = new Color()
  _directionalLights = new Color()
  _pointLights = new Color()
  // Needed for PointLight
  _vector3 = new Vector3()
  _centroid = new Vector3()
  _normal = new Vector3()
  _normalViewMatrix = new Matrix3()
  constructor(parameters = {}) {
    // console.log('THREE.CanvasRenderer', THREE.REVISION);

    this._canvas = parameters.canvas || new Canvas()

    this._canvasWidth = this._canvas.width
    this._canvasHeight = this._canvas.height
    this._canvasWidthHalf = Math.floor(this._canvasWidth / 2)
    this._canvasHeightHalf = Math.floor(this._canvasHeight / 2)

    this._context = this._canvas.getContext('2d')
    this._clearAlpha = parameters.alpha === true ? 0 : 1
    this._viewportWidth = this._canvasWidth
    this._viewportHeight = this._canvasHeight
    /* TODO
    _canvas.mozImageSmoothingEnabled = false;
    _canvas.webkitImageSmoothingEnabled = false;
    _canvas.msImageSmoothingEnabled = false;
    _canvas.imageSmoothingEnabled = false;
    */
    this._context.imageSmoothingEnabled = !!parameters.imageSmoothingEnabled
    // this.domElement = _canvas

    this.autoClear = true
    this.sortObjects = true
    this.sortElements = true

    this.info = {
      render: {
        vertices: 0,
        faces: 0
      }
    }

    
  }
  // API
  getContext () {
    return this._context
  }

  getContextAttributes () {
    return this._context.getContextAttributes()
  }

  getPixelRatio () {
    return this._pixelRatio
  }

  setPixelRatio (value) {
    if (value !== undefined) this._pixelRatio = value
  }

  setSize (width, height) {
    this._canvasWidth = width * this._pixelRatio
    this._canvasHeight = height * this._pixelRatio

    this._canvas.width = this._canvasWidth
    this._canvas.height = this._canvasHeight

    this._canvasWidthHalf = Math.floor(this._canvasWidth / 2)
    this._canvasHeightHalf = Math.floor(this._canvasHeight / 2)

    // if (updateStyle !== false) {
    //   this._canvas.style.width = width + 'px'
    //   this._canvas.style.height = height + 'px'
    // }

    this._clipBox.min.set(-this._canvasWidthHalf, -this._canvasHeightHalf)
    this._clipBox.max.set(this._canvasWidthHalf, this._canvasHeightHalf)

    this._clearBox.min.set(-this._canvasWidthHalf, -this._canvasHeightHalf)
    this._clearBox.max.set(this._canvasWidthHalf, this._canvasHeightHalf)

    this._contextGlobalAlpha = 1
    this._contextGlobalCompositeOperation = 0
    this._contextStrokeStyle = null
    this._contextFillStyle = null
    this._contextLineWidth = null
    this._contextLineCap = null
    this._contextLineJoin = null

    this.setViewport(0,0, width, height)
  }

  getSize () {
    return {
      width: this._canvasWidth,
      height: this._canvasHeight
    }
  }
  getDrawingBufferSize() {
		return {
			width: this._canvasWidth * this._pixelRatio,
			height: this._canvasHeight * this._pixelRatio
		};
	};

  setViewport (x, y, width, height) {
    this._viewportX = x * this._pixelRatio
    this._viewportY = y * this._pixelRatio

    this._viewportWidth = width * this._pixelRatio
    this._viewportHeight = height * this._pixelRatio
  }

  setScissor () {}
  setScissorTest () {}

  setClearColor (color, alpha) {
    this._clearColor.set(color)
    this._clearAlpha = alpha !== undefined ? alpha : 1

    this._clearBox.min.set(-this._canvasWidthHalf, -this._canvasHeightHalf)
    this._clearBox.max.set(this._canvasWidthHalf, this._canvasHeightHalf)
  }

  setClearColorHex (hex, alpha) {
    console.warn('THREE.CanvasRenderer: .setClearColorHex() is being removed. Use .setClearColor() instead.')
    this.setClearColor( alpha)
  }

  getClearColor () {
    return this._clearColor
  }

  getClearAlpha () {
    return this._clearAlpha
  }

  getMaxAnisotropy () {
    return 0
  }

  clear () {
    if (this._clearBox.isEmpty() === false) {
      this._clearBox.intersect(this._clipBox)
      this._clearBox.expandByScalar(2)

      this._clearBox.min.x = this._clearBox.min.x + this._canvasWidthHalf
      this._clearBox.min.y = -this._clearBox.min.y + this._canvasHeightHalf // higher y value !
      this._clearBox.max.x = this._clearBox.max.x + this._canvasWidthHalf
      this._clearBox.max.y = -this._clearBox.max.y + this._canvasHeightHalf // lower y value !

      if (this._clearAlpha < 1) {
        this._context.clearRect(this._clearBox.min.x | 0, this._clearBox.max.y | 0, (this._clearBox.max.x - this._clearBox.min.x) | 0, (this._clearBox.min.y - this._clearBox.max.y) | 0)
      }

      if (this._clearAlpha > 0) {
        this._setOpacity(1)
        this._setBlending(NormalBlending)

        this._setFillStyle('rgba(' + Math.floor(this._clearColor.r * 255) + ',' + Math.floor(this._clearColor.g * 255) + ',' + Math.floor(this._clearColor.b * 255) + ',' + this._clearAlpha + ')')

        this._context.fillRect(this._clearBox.min.x | 0, this._clearBox.max.y | 0, (this._clearBox.max.x - this._clearBox.min.x) | 0, (this._clearBox.min.y - this._clearBox.max.y) | 0)
      }

      this._clearBox.makeEmpty()
    }
  }

  // compatibility
  clearColor () {}
  clearDepth () {}
  clearStencil () {}

  render (scene, camera) {
    if (camera.isCamera === undefined) {
      console.error('THREE.CanvasRenderer.render: camera is not an instance of THREE.Camera.')
      return
    }

    var background = scene.background

    if (background && background.isColor) {
      this._setOpacity(1)
      this._setBlending(NormalBlending)

      this._setFillStyle(background.getStyle())
      this._context.fillRect(0, 0, this._canvasWidth, this._canvasHeight)
    } else if (this.autoClear === true) {
      this.clear()
    }

    this.info.render.vertices = 0
    this.info.render.faces = 0

    this._context.setTransform(this._viewportWidth / this._canvasWidth, 0, 0, -this._viewportHeight / this._canvasHeight, this._viewportX, this._canvasHeight - this._viewportY)
    this._context.translate(this._canvasWidthHalf, this._canvasHeightHalf)

    this._renderData = this._projector.projectScene(scene, camera, this.sortObjects, this.sortElements)
    this._elements = this._renderData.elements
    this._lights = this._renderData.lights

    this._normalViewMatrix.getNormalMatrix(camera.matrixWorldInverse)

    /* DEBUG
    setFillStyle( 'rgba( 0, 255, 255, 0.5 )' );
    _context.fillRect( _clipBox.min.x, _clipBox.min.y, _clipBox.max.x - _clipBox.min.x, _clipBox.max.y - _clipBox.min.y );
    */
    this._calculateLights()

    for (var e = 0, el = this._elements.length; e < el; e++) {
      var element = this._elements[e]

      var material = element.material

      if (material === undefined || material.opacity === 0) continue

      this._elemBox.makeEmpty()

      if (element instanceof RenderableSprite) {
        this._v1 = element
        this._v1.x *= this._canvasWidthHalf
        this._v1.y *= this._canvasHeightHalf

        this._renderSprite(this._v1, element, material)
      } else if (element instanceof RenderableLine) {
        this._v1 = element.v1
        this._v2 = element.v2

        this._v1.positionScreen.x *= this._canvasWidthHalf
        this._v1.positionScreen.y *= this._canvasHeightHalf
        this._v2.positionScreen.x *= this._canvasWidthHalf
        this._v2.positionScreen.y *= this._canvasHeightHalf

        this._elemBox.setFromPoints([this._v1.positionScreen, this._v2.positionScreen])

        if (this._clipBox.intersectsBox(this._elemBox) === true) {
          this._renderLine(this._v1, this._v2, element, material)
        }
      } else if (element instanceof RenderableFace) {
        this._v1 = element.v1
        this._v2 = element.v2
        this._v3 = element.v3

        if (this._v1.positionScreen.z < -1 || this._v1.positionScreen.z > 1) continue
        if (this._v2.positionScreen.z < -1 || this._v2.positionScreen.z > 1) continue
        if (this._v3.positionScreen.z < -1 || this._v3.positionScreen.z > 1) continue

        this._v1.positionScreen.x *= this._canvasWidthHalf
        this._v1.positionScreen.y *= this._canvasHeightHalf
        this._v2.positionScreen.x *= this._canvasWidthHalf
        this._v2.positionScreen.y *= this._canvasHeightHalf
        this._v3.positionScreen.x *= this._canvasWidthHalf
        this._v3.positionScreen.y *= this._canvasHeightHalf

        if (material.overdraw > 0) {
          this._expand(this._v1.positionScreen, this._v2.positionScreen, material.overdraw)
          this._expand(this._v2.positionScreen, this._v3.positionScreen, material.overdraw)
          this._expand(this._v3.positionScreen, this._v1.positionScreen, material.overdraw)
        }

        this._elemBox.setFromPoints([this._v1.positionScreen, this._v2.positionScreen, this._v3.positionScreen])

        if (this._clipBox.intersectsBox(this._elemBox) === true) {
          this._renderFace3(this._v1, this._v2, this._v3, 0, 1, 2, element, material)
        }
      }

      /* DEBUG
      setLineWidth( 1 );
      setStrokeStyle( 'rgba( 0, 255, 0, 0.5 )' );
      _context.strokeRect( _elemBox.min.x, _elemBox.min.y, _elemBox.max.x - _elemBox.min.x, _elemBox.max.y - _elemBox.min.y );
      */
      this._clearBox.union(this._elemBox)
    }

    /* DEBUG
    setLineWidth( 1 );
    setStrokeStyle( 'rgba( 255, 0, 0, 0.5 )' );
    _context.strokeRect( _clearBox.min.x, _clearBox.min.y, _clearBox.max.x - _clearBox.min.x, _clearBox.max.y - _clearBox.min.y );
    */
    this._context.setTransform(1, 0, 0, 1, 0, 0)
  }
  //
  _calculateLights() {
    this._ambientLight.setRGB(0, 0, 0)
    this._directionalLights.setRGB(0, 0, 0)
    this._pointLights.setRGB(0, 0, 0)

    for (var l = 0, ll = this._lights.length; l < ll; l++) {
      var light = this._lights[l]
      var lightColor = light.color

      if (light.isAmbientLight) {
        this._ambientLight.add(lightColor)
      } else if (light.isDirectionalLight) {
        // for sprites
        this._directionalLights.add(lightColor)
      } else if (light.isPointLight) {
        // for sprites
        this._pointLights.add(lightColor)
      }
    }
  }

  _calculateLight(position, normal, color) {
    for (var l = 0, ll = this._lights.length; l < ll; l++) {
      var light = this._lights[l]

      this._lightColor.copy(light.color)

      if (light.isDirectionalLight) {
        let lightPosition = this._vector3.setFromMatrixPosition(light.matrixWorld).normalize()

        let amount = normal.dot(lightPosition)

        if (amount <= 0) continue

        amount *= light.intensity

        color.add(this._lightColor.multiplyScalar(amount))
      } else if (light.isPointLight) {
        let lightPosition = this._vector3.setFromMatrixPosition(light.matrixWorld)

        let amount = normal.dot(this._vector3.subVectors(lightPosition, position).normalize())

        if (amount <= 0) continue

        amount *= light.distance == 0 ? 1 : 1 - Math.min(position.distanceTo(lightPosition) / light.distance, 1)

        if (amount == 0) continue

        amount *= light.intensity

        color.add(this._lightColor.multiplyScalar(amount))
      }
    }
  }

  _renderSprite(v1, element, material) {
    this._setOpacity(material.opacity)
    this._setBlending(material.blending)

    var scaleX = element.scale.x * this._canvasWidthHalf
    var scaleY = element.scale.y * this._canvasHeightHalf

    var dist = Math.sqrt(scaleX * scaleX + scaleY * scaleY) // allow for rotated sprite
    this._elemBox.min.set(v1.x - dist, v1.y - dist)
    this._elemBox.max.set(v1.x + dist, v1.y + dist)

    if (material.isSpriteMaterial) {
      var texture = material.map

      if (texture !== null) {
        var pattern = this._patterns[texture.id]

        if (pattern === undefined || pattern.version !== texture.version) {
          pattern = this._textureToPattern(texture)
          this._patterns[texture.id] = pattern
        }

        if (pattern.canvas !== undefined) {
          this._setFillStyle(pattern.canvas)

          var bitmap = texture.image

          var ox = bitmap.width * texture.offset.x
          var oy = bitmap.height * texture.offset.y

          var sx = bitmap.width * texture.repeat.x
          var sy = bitmap.height * texture.repeat.y

          var cx = scaleX / sx
          var cy = scaleY / sy

          this._context.save()
          this._context.translate(v1.x, v1.y)
          if (material.rotation !== 0) this._context.rotate(material.rotation)
          this._context.translate(-scaleX / 2, -scaleY / 2)
          this._context.scale(cx, cy)
          this._context.translate(-ox, -oy)
          this._context.fillRect(ox, oy, sx, sy)
          this._context.restore()
        }
      } else {
        // no texture
        this._setFillStyle(material.color.getStyle())

        this._context.save()
        this._context.translate(v1.x, v1.y)
        if (material.rotation !== 0) this._context.rotate(material.rotation)
        this._context.scale(scaleX, -scaleY)
        this._context.fillRect(-0.5, -0.5, 1, 1)
        this._context.restore()
      }
    } else if (material.isSpriteCanvasMaterial) {
      this._setStrokeStyle(material.color.getStyle())
      this._setFillStyle(material.color.getStyle())

      this._context.save()
      this._context.translate(v1.x, v1.y)
      if (material.rotation !== 0) this._context.rotate(material.rotation)
      this._context.scale(scaleX, scaleY)

      material.program(this._context)

      this._context.restore()
    } else if (material.isPointsMaterial) {
      this._setFillStyle(material.color.getStyle())

      this._context.save()
      this._context.translate(v1.x, v1.y)
      if (material.rotation !== 0) this._context.rotate(material.rotation)
      this._context.scale(scaleX * material.size, -scaleY * material.size)
      this._context.fillRect(-0.5, -0.5, 1, 1)
      this._context.restore()
    }

    /* DEBUG
    setStrokeStyle( 'rgb(255,255,0)' );
    _context.beginPath();
    _context.moveTo( v1.x - 10, v1.y );
    _context.lineTo( v1.x + 10, v1.y );
    _context.moveTo( v1.x, v1.y - 10 );
    _context.lineTo( v1.x, v1.y + 10 );
    _context.stroke();
    */
  }

  _renderLine(v1, v2, element, material) {
    this._setOpacity(material.opacity)
    this._setBlending(material.blending)

    this._context.beginPath()
    this._context.moveTo(v1.positionScreen.x, v1.positionScreen.y)
    this._context.lineTo(v2.positionScreen.x, v2.positionScreen.y)

    if (material.isLineBasicMaterial) {
      this._setLineWidth(material.linewidth)
      this._setLineCap(material.linecap)
      this._setLineJoin(material.linejoin)

      if (material.vertexColors !== VertexColors) {
        this._setStrokeStyle(material.color.getStyle())
      } else {
        var colorStyle1 = element.vertexColors[0].getStyle()
        var colorStyle2 = element.vertexColors[1].getStyle()

        if (colorStyle1 === colorStyle2) {
          this._setStrokeStyle(colorStyle1)
        } else {
          try {
            var grad = this._context.createLinearGradient(v1.positionScreen.x, v1.positionScreen.y, v2.positionScreen.x, v2.positionScreen.y)
            grad.addColorStop(0, colorStyle1)
            grad.addColorStop(1, colorStyle2)
          } catch (exception) {
            grad = colorStyle1
          }

          this._setStrokeStyle(grad)
        }
      }

      if (material.isLineDashedMaterial) {
        this._setLineDash([material.dashSize, material.gapSize])
      }

      this._context.stroke()
      this._elemBox.expandByScalar(material.linewidth * 2)

      if (material.isLineDashedMaterial) {
        this._setLineDash([])
      }
    }
  }

  _renderFace3(v1, v2, v3, uv1, uv2, uv3, element, material) {
    this.info.render.vertices += 3
    this.info.render.faces++

    this._setOpacity(material.opacity)
    this._setBlending(material.blending)

    this._v1x = v1.positionScreen.x
    this._v1y = v1.positionScreen.y
    this._v2x = v2.positionScreen.x
    this._v2y = v2.positionScreen.y
    this._v3x = v3.positionScreen.x
    this._v3y = v3.positionScreen.y

    this._drawTriangle(this._v1x, this._v1y, this._v2x, this._v2y, this._v3x, this._v3y)

    if ((material.isMeshLambertMaterial || material.isMeshPhongMaterial || material.isMeshStandardMaterial) && material.map === null) {
      this._diffuseColor.copy(material.color)
      this._emissiveColor.copy(material.emissive)

      if (material.vertexColors === FaceColors) {
        this._diffuseColor.multiply(element.color)
      }

      this._color.copy(this._ambientLight)

      this._centroid.copy(v1.positionWorld).add(v2.positionWorld).add(v3.positionWorld).divideScalar(3)

      this._calculateLight(this._centroid, element.normalModel, this._color)

      this._color.multiply(this._diffuseColor).add(this._emissiveColor)

      material.wireframe === true ? this._strokePath(this._color, material.wireframeLinewidth, material.wireframeLinecap, material.wireframeLinejoin) : this._fillPath(this._color)
    } else if (material.isMeshBasicMaterial || material.isMeshLambertMaterial || material.isMeshPhongMaterial || material.isMeshStandardMaterial) {
      if (material.map !== null) {
        var mapping = material.map.mapping

        if (mapping === UVMapping) {
          this._uvs = element.uvs
          this._patternPath(this._v1x, this._v1y, this._v2x, this._v2y, this._v3x, this._v3y, this._uvs[uv1].x, this._uvs[uv1].y, this._uvs[uv2].x, this._uvs[uv2].y, this._uvs[uv3].x, this._uvs[uv3].y, material.map)
        }
      } else if (material.envMap !== null) {
        if (material.envMap.mapping === SphericalReflectionMapping) {
          this._normal.copy(element.vertexNormalsModel[uv1]).applyMatrix3(this._normalViewMatrix)
          this._uv1x = 0.5 * this._normal.x + 0.5
          this._uv1y = 0.5 * this._normal.y + 0.5

          this._normal.copy(element.vertexNormalsModel[uv2]).applyMatrix3(this._normalViewMatrix)
          this._uv2x = 0.5 * this._normal.x + 0.5
          this._uv2y = 0.5 * this._normal.y + 0.5

          this._normal.copy(element.vertexNormalsModel[uv3]).applyMatrix3(this._normalViewMatrix)
          this._uv3x = 0.5 * this._normal.x + 0.5
          this._uv3y = 0.5 * this._normal.y + 0.5

          this._patternPath(this._v1x, this._v1y, this._v2x, this._v2y, this._v3x, this._v3y, this._uv1x, this._uv1y, this._uv2x, this._uv2y, this._uv3x, this._uv3y, material.envMap)
        }
      } else {
        this._color.copy(material.color)

        if (material.vertexColors === FaceColors) {
          this._color.multiply(element.color)
        }

        material.wireframe === true ? this._strokePath(this._color, material.wireframeLinewidth, material.wireframeLinecap, material.wireframeLinejoin) : this._fillPath(this._color)
      }
    } else if (material.isMeshNormalMaterial) {
      this._normal.copy(element.normalModel).applyMatrix3(this._normalViewMatrix)

      this._color.setRGB(this._normal.x, this._normal.y, this._normal.z).multiplyScalar(0.5).addScalar(0.5)

      material.wireframe === true ? this._strokePath(this._color, material.wireframeLinewidth, material.wireframeLinecap, material.wireframeLinejoin) : this._fillPath(this._color)
    } else {
      this._color.setRGB(1, 1, 1)

      material.wireframe === true ? this._strokePath(this._color, material.wireframeLinewidth, material.wireframeLinecap, material.wireframeLinejoin) : this._fillPath(this._color)
    }
  }

  //
  _drawTriangle(x0, y0, x1, y1, x2, y2) {
    this._context.beginPath()
    this._context.moveTo(x0, y0)
    this._context.lineTo(x1, y1)
    this._context.lineTo(x2, y2)
    this._context.closePath()
  }

  _strokePath(color, linewidth, linecap, linejoin) {
    this._setLineWidth(linewidth)
    this._setLineCap(linecap)
    this._setLineJoin(linejoin)
    this._setStrokeStyle(color.getStyle())

    this._context.stroke()

    this._elemBox.expandByScalar(linewidth * 2)
  }

  _fillPath(color) {
    this._setFillStyle(color.getStyle())
    this._context.fill()
  }

  _textureToPattern(texture) {
    if (texture.version === 0 || texture instanceof CompressedTexture || texture instanceof DataTexture) {
      return {
        canvas: undefined,
        version: texture.version
      }
    }

    var image = texture.image

    if (image.complete === false) {
      return {
        canvas: undefined,
        version: 0
      }
    }

    var repeatX = texture.wrapS === RepeatWrapping || texture.wrapS === MirroredRepeatWrapping
    var repeatY = texture.wrapT === RepeatWrapping || texture.wrapT === MirroredRepeatWrapping

    var mirrorX = texture.wrapS === MirroredRepeatWrapping
    var mirrorY = texture.wrapT === MirroredRepeatWrapping

    //
    var canvas = new Canvas()
    canvas.width = image.width * (mirrorX ? 2 : 1)
    canvas.height = image.height * (mirrorY ? 2 : 1)

    var context = canvas.getContext('2d')
    context.imageSmoothingEnabled = false
    context.setTransform(1, 0, 0, -1, 0, image.height)
    context.drawImage(image, 0, 0)

    if (mirrorX === true) {
      context.setTransform(-1, 0, 0, -1, image.width, image.height)
      context.drawImage(image, -image.width, 0)
    }

    if (mirrorY === true) {
      context.setTransform(1, 0, 0, 1, 0, 0)
      context.drawImage(image, 0, image.height)
    }

    if (mirrorX === true && mirrorY === true) {
      context.setTransform(-1, 0, 0, 1, image.width, 0)
      context.drawImage(image, -image.width, image.height)
    }

    var repeat = 'no-repeat'

    if (repeatX === true && repeatY === true) {
      repeat = 'repeat'
    } else if (repeatX === true) {
      repeat = 'repeat-x'
    } else if (repeatY === true) {
      repeat = 'repeat-y'
    }

    var pattern = this._context.createPattern(canvas, repeat)

    if (texture.onUpdate) texture.onUpdate(texture)

    return {
      canvas: pattern,
      version: texture.version
    }
  }

  _patternPath(x0, y0, x1, y1, x2, y2, u0, v0, u1, v1, u2, v2, texture) {
    var pattern = this._patterns[texture.id]

    if (pattern === undefined || pattern.version !== texture.version) {
      pattern = this._textureToPattern(texture)
      this._patterns[texture.id] = pattern
    }

    if (pattern.canvas !== undefined) {
      this._setFillStyle(pattern.canvas)
    } else {
      this._setFillStyle('rgba( 0, 0, 0, 1)')
      this._context.fill()
      return
    }

    // http://extremelysatisfactorytotalitarianism.com/blog/?p=2120
    var a,
      b,
      c,
      d,
      e,
      f,
      det,
      idet,
      offsetX = texture.offset.x / texture.repeat.x,
      offsetY = texture.offset.y / texture.repeat.y,
      width = texture.image.width * texture.repeat.x,
      height = texture.image.height * texture.repeat.y

    u0 = (u0 + offsetX) * width
    v0 = (v0 + offsetY) * height

    u1 = (u1 + offsetX) * width
    v1 = (v1 + offsetY) * height

    u2 = (u2 + offsetX) * width
    v2 = (v2 + offsetY) * height

    x1 -= x0
    y1 -= y0
    x2 -= x0
    y2 -= y0

    u1 -= u0
    v1 -= v0
    u2 -= u0
    v2 -= v0

    det = u1 * v2 - u2 * v1

    if (det === 0) return

    idet = 1 / det

    a = (v2 * x1 - v1 * x2) * idet
    b = (v2 * y1 - v1 * y2) * idet
    c = (u1 * x2 - u2 * x1) * idet
    d = (u1 * y2 - u2 * y1) * idet

    e = x0 - a * u0 - c * v0
    f = y0 - b * u0 - d * v0

    this._context.save()
    this._context.transform(a, b, c, d, e, f)
    this._context.fill()
    this._context.restore()
  }

  /*
  _clipImage( x0, y0, x1, y1, x2, y2, u0, v0, u1, v1, u2, v2, image ) {

      // http://extremelysatisfactorytotalitarianism.com/blog/?p=2120

      var a, b, c, d, e, f, det, idet,
      width = image.width - 1,
      height = image.height - 1;

      u0 *= width; v0 *= height;
      u1 *= width; v1 *= height;
      u2 *= width; v2 *= height;

      x1 -= x0; y1 -= y0;
      x2 -= x0; y2 -= y0;

      u1 -= u0; v1 -= v0;
      u2 -= u0; v2 -= v0;

      det = u1 * v2 - u2 * v1;

      idet = 1 / det;

      a = ( v2 * x1 - v1 * x2 ) * idet;
      b = ( v2 * y1 - v1 * y2 ) * idet;
      c = ( u1 * x2 - u2 * x1 ) * idet;
      d = ( u1 * y2 - u2 * y1 ) * idet;

      e = x0 - a * u0 - c * v0;
      f = y0 - b * u0 - d * v0;

      _context.save();
      _context.transform( a, b, c, d, e, f );
      _context.clip();
      _context.drawImage( image, 0, 0 );
      _context.restore();

  }
  */
  // Hide anti-alias gaps
  _expand(v1, v2, pixels) {
    var x = v2.x - v1.x,
      y = v2.y - v1.y,
      det = x * x + y * y,
      idet

    if (det === 0) return

    idet = pixels / Math.sqrt(det)

    x *= idet
    y *= idet

    v2.x += x
    v2.y += y
    v1.x -= x
    v1.y -= y
  }

  // Context cached methods.
  _setOpacity(value) {
    if (this._contextGlobalAlpha !== value) {
      this._context.globalAlpha = value
      this._contextGlobalAlpha = value
    }
  }

  _setBlending(value) {
    if (this._contextGlobalCompositeOperation !== value) {
      if (value === NormalBlending) {
        this._context.globalCompositeOperation = 'source-over'
      } else if (value === AdditiveBlending) {
        this._context.globalCompositeOperation = 'lighter'
      } else if (value === SubtractiveBlending) {
        this._context.globalCompositeOperation = 'darker'
      } else if (value === MultiplyBlending) {
        this._context.globalCompositeOperation = 'multiply'
      }

      this._contextGlobalCompositeOperation = value
    }
  }

  _setLineWidth(value) {
    if (this._contextLineWidth !== value) {
      this._context.lineWidth = value
      this._contextLineWidth = value
    }
  }

  _setLineCap(value) {
    // "butt", "round", "square"

    if (this._contextLineCap !== value) {
      this._context.lineCap = value
      this._contextLineCap = value
    }
  }

  _setLineJoin(value) {
    // "round", "bevel", "miter"

    if (this._contextLineJoin !== value) {
      this._context.lineJoin = value
      this._contextLineJoin = value
    }
  }

  _setStrokeStyle(value) {
    if (this._contextStrokeStyle !== value) {
      this._context.strokeStyle = value
      this._contextStrokeStyle = value
    }
  }

  _setFillStyle(value) {
    if (this._contextFillStyle !== value) {
      this._context.fillStyle = value
      this._contextFillStyle = value
    }
  }

  _setLineDash(value) {
    if (this._contextLineDash.length !== value.length) {
      this._context.setLineDash(value)
      this._contextLineDash = value
    }
  }
}
