import {CGFobject} from '../lib/CGF.js';
/**
 * MyCylinder
 * @constructor
 * @param scene - Reference to MyScene object
 * @param slices - Number of slices around the cylinder
 * @param stacks - Number of stacks of the cylinder
 */
export class MyCylinder extends CGFobject {
    constructor(scene, slices, stacks){
        super(scene);
        this.slices = slices;
        this.stacks = stacks;
        this.initBuffers();
    }
    
    initBuffers() {
        this.vertices = [];
        this.indices = [];
        this.normals = [];

        const angleIncrement = 2 * Math.PI / this.slices;
        const stackHeight = 1 / this.stacks;    
        
        for(let i= 0; i < this.stacks; i++){
            for (let j = 0; j < this.slices; j++) {
                const angle = j * angleIncrement;
                const nextAngle = (j + 1) * angleIncrement;

                // Vertices
                this.vertices.push(
                    Math.cos(angle), Math.sin(angle), i * stackHeight, 
                    Math.cos(nextAngle), Math.sin(nextAngle), i * stackHeight,
                    Math.cos(angle), Math.sin(angle), (i + 1) * stackHeight,
                    Math.cos(nextAngle), Math.sin(nextAngle), (i + 1) * stackHeight
                );

                this.normals.push(Math.cos(angle), Math.sin(angle), 0);
                
                this.normals.push(Math.cos(nextAngle), Math.sin(nextAngle), 0);
                
                this.normals.push(Math.cos(angle), Math.sin(angle), 0);
                
                this.normals.push(Math.cos(nextAngle), Math.sin(nextAngle), 0);

                const baseIndex = (i * this.slices + j) * 4;
                this.indices.push(
                    baseIndex, baseIndex + 1, baseIndex + 2,
                    baseIndex + 1, baseIndex + 3, baseIndex + 2
                );
            }
        }

        //The defined indices (and corresponding vertices)
        //will be read in groups of three to draw triangles
        this.primitiveType = this.scene.gl.TRIANGLES;

        this.initGLBuffers();
    }
}

