import { Object3D } from '../core/Object3D.js';

/**
 * @author mrdoob / http://mrdoob.com/
 */

class Group extends Object3D {
	type = 'Group';
	isGroup = true;
	constructor() {
		super()
	}
}

export { Group };
