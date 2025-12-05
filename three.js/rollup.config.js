import {
    nodeResolve } from '@rollup/plugin-node-resolve';
function glsl() {

	return {

		transform( code, id ) {

			if ( /\.glsl$/.test( id ) === false ) return;

			var transformedCode = 'export default ' + JSON.stringify(
				code
					.replace( /[ \t]*\/\/.*\n/g, '' ) // remove //
					.replace( /[ \t]*\/\*[\s\S]*?\*\//g, '' ) // remove /* */
					.replace( /\n{2,}/g, '\n' ) // # \n+ to \n
			) + ';';
			return {
				code: transformedCode,
				map: { mappings: '' }
			};

		}

	};

}
/**
 * 将 import xx from 'three' 替换为 import xx from 'three-skia'
 */
function replaceImportThree() {
	return {
		transform(code, id) {
			if (/import .+? from ['"]three['"]/.test(code)) {
				return code.replace(/from ['"]three['"]/g, 'from \'three-skia\'')
			}
		}
	}
}

export default {
	input: 'src/Three.js',
	plugins: [
		glsl(),
		nodeResolve()
	],
	// sourceMap: true,
	output: [
		{
			format: 'commonjs',
			file: 'build/three.js',
			// indent: '\t'
		},
		{
			format: 'es',
			file: 'build/three.module.js',
			// indent: '\t'
		}
	],
	external: ['skia-canvas']
};
