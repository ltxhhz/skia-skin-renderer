/**
 * @author mrdoob / http://mrdoob.com/
 */

import { Texture } from './Texture.js';

class CanvasTexture extends Texture {

	isCanvasTexture = true;
	constructor(canvas, mapping, wrapS, wrapT, magFilter, minFilter, format, type, anisotropy) {

		super(canvas, mapping, wrapS, wrapT, magFilter, minFilter, format, type, anisotropy);

		this.needsUpdate = true;

	}
}

export { CanvasTexture };
