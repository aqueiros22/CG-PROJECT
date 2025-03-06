import {CGFobject} from '../lib/CGF.js';
/**
 * MyUnitCube
 * @constructor
 * @param scene - Reference to MyScene object
 */
export class MyUnitCube extends CGFobject {
    constructor(scene) {
		super(scene);
		this.initBuffers();
	}
    initBuffers() {
		this.vertices = [
            //FACE FRONTAL
			-0.5, -0.5, 0.5,	//0
			0.5, -0.5 , 0.5,	//1
			0.5, 0.5, 0.5,	    //2
			-0.5 , 0.5, 0.5,    //3
            //FACE SUPERIOR
            -0.5, 0.5, 0.5,	    //4
			0.5, 0.5 , 0.5,	    //5
			0.5, 0.5, -0.5,	    //6
			-0.5 , 0.5, -0.5,   //7
            //FACE LATERAL DIREITA
            0.5, -0.5, 0.5,	    //8
			0.5, -0.5 , -0.5,	//9
			0.5, 0.5, -0.5,	    //10
			0.5 , 0.5, 0.5,     //11
            //FACE LATERAL ESQUERDA
            -0.5, -0.5, -0.5,	//12
			-0.5, -0.5 , 0.5,	//13
			-0.5, 0.5, 0.5,	    //14
			-0.5 , 0.5, -0.5,   //15
            //FACE ANTERIOR
            0.5, -0.5, -0.5,	//16
			-0.5, -0.5 , -0.5,	//17
			-0.5, 0.5, -0.5,	//18
			0.5 , 0.5, -0.5,    //19
            //FACE INFERIOR
            -0.5, -0.5, -0.5,	//20
			0.5, -0.5 , -0.5,	//21
			0.5, -0.5, 0.5,	    //22
			-0.5 , -0.5, 0.5,   //23
		];

		//Counter-clockwise reference of vertices
		this.indices = [
			0, 1, 2,
			2, 3, 0,
            4, 5, 6,
            6, 7, 4,
            8, 9, 10,
            10, 11, 8,
            12, 13, 14,
            14, 15, 12,
            16, 17, 18,
            18, 19, 16,
            20, 21, 22,
            22, 23, 20
		];

        // Adicionando normais para cada vertice
        this.normals = [
            // FACE FRONTAL - normal: (0, 0, 1)
            0, 0, 1,    // vertex 0
            0, 0, 1,    // vertex 1
            0, 0, 1,    // vertex 2
            0, 0, 1,    // vertex 3
            
            // FACE SUPERIOR - normal: (0, 1, 0)
            0, 1, 0,    // vertex 4
            0, 1, 0,    // vertex 5
            0, 1, 0,    // vertex 6
            0, 1, 0,    // vertex 7
            
            // FACE LATERAL DIREITA - normal: (1, 0, 0)
            1, 0, 0,    // vertex 8
            1, 0, 0,    // vertex 9
            1, 0, 0,    // vertex 10
            1, 0, 0,    // vertex 11
            
            // FACE LATERAL ESQUERDA - normal: (-1, 0, 0)
            -1, 0, 0,   // vertex 12
            -1, 0, 0,   // vertex 13
            -1, 0, 0,   // vertex 14
            -1, 0, 0,   // vertex 15
            
            // FACE ANTERIOR - normal: (0, 0, -1)
            0, 0, -1,   // vertex 16
            0, 0, -1,   // vertex 17
            0, 0, -1,   // vertex 18
            0, 0, -1,   // vertex 19
            
            // FACE INFERIOR - normal: (0, -1, 0)
            0, -1, 0,   // vertex 20
            0, -1, 0,   // vertex 21
            0, -1, 0,   // vertex 22
            0, -1, 0    // vertex 23
        ];

		//The defined indices (and corresponding vertices)
		//will be read in groups of three to draw triangles
		this.primitiveType = this.scene.gl.TRIANGLES;
		this.initGLBuffers();
	}
}