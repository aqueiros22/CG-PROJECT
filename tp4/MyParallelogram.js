import {CGFobject} from '../lib/CGF.js';
/**
 * MyParallelogram
 * @constructor
 * @param scene - Reference to MyScene object
 */
export class MyParallelogram extends CGFobject {
    constructor(scene, coords) {
        super(scene);
        this.initBuffers();
        if (coords != undefined)
            this.updateTexCoords(coords);
    }
    
    initBuffers() {
        this.vertices = [
            0, 0, 0,    //0
            2, 0, 0,    //1
            3, 1, 0,    //2
            1, 1, 0     //3
        ];

        //Counter-clockwise reference of vertices
        this.indices = [
            0, 1, 3,
            1, 2, 3,
            0, 3, 1,
            1, 3, 2,
        ];

        this.normals = [
            0, 0, -1,
            0, 0, -1,
            0, 0, -1,
            0, 0, -1,
        ];

        // Texture coordinates for the yellow parallelogram in tangram.png
        this.texCoords = [
            0.25, 0.75,  // Vertex 0
            0.75, 0.75,  // Vertex 1
            0.75, 1.0,   // Vertex 2
            0.5, 1.0    // Vertex 3
        ];

        //The defined indices (and corresponding vertices)
        //will be read in groups of three to draw triangles
        this.primitiveType = this.scene.gl.TRIANGLES;

        this.initGLBuffers();
    }

    /**
     * @method updateTexCoords
     * Updates the list of texture coordinates of the parallelogram
     * @param {Array} coords - Array of texture coordinates
     */
    updateTexCoords(coords) {
        this.texCoords = [...coords];
        this.updateTexCoordsGLBuffers();
    }
}

