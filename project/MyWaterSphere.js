import { CGFobject } from '../lib/CGF.js';

/**
 * MySphere
 * @constructor
 * @param scene - Reference to MyScene object
 * @param slices - Number of divisions around the Y axis
 * @param stacks - Number of divisions from the equator to each pole
 */
export class MySphere extends CGFobject {
    constructor(scene, slices, stacks) {
        super(scene);
        this.slices = slices || 16;
        this.stacks = stacks || 8;
        this.initBuffers();
    }

    initBuffers() {
        this.vertices = [];
        this.indices = [];
        this.normals = [];
        this.texCoords = [];

        // Generate vertices, normals, and texture coordinates
        for (let stack = 0; stack <= this.stacks; stack++) {
            // Angle from Y-axis (0 at north pole, PI at south pole)
            const phi = (Math.PI * stack) / this.stacks;
            
            for (let slice = 0; slice <= this.slices; slice++) {
                // Angle around Y-axis
                const theta = (2 * Math.PI * slice) / this.slices;
                
                // Spherical to Cartesian coordinates
                const x = Math.sin(phi) * Math.cos(theta);
                const y = Math.cos(phi);
                const z = Math.sin(phi) * Math.sin(theta);
                
                // Add vertex
                this.vertices.push(x, y, z);
                
                // Normal at this vertex (same as position for a unit sphere)
                this.normals.push(x, y, z);
                
                // Texture coordinates - map the longitude and latitude to S and T
                // For Earth texture, we need to flip the S coordinate
                const s = 1 - (slice / this.slices);
                const t = stack / this.stacks;
                this.texCoords.push(s, t);
            }
        }

        // Generate indices - REVERSED winding order to make the texture visible from outside
        for (let stack = 0; stack < this.stacks; stack++) {
            for (let slice = 0; slice < this.slices; slice++) {
                const first = stack * (this.slices + 1) + slice;
                const second = first + this.slices + 1;
                
                // Two triangles per quad - REVERSED order
                this.indices.push(first, first + 1, second);
                this.indices.push(second, first + 1, second + 1);
            }
        }

        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }

    /**
     * Updates texture coordinates based on new amplification factors
     * @param {*} ampS - Amplification factor in S
     * @param {*} ampT - Amplification factor in T
     */
    updateTexCoords(ampS, ampT) {
        this.texCoords = [];
        
        for (let stack = 0; stack <= this.stacks; stack++) {
            for (let slice = 0; slice <= this.slices; slice++) {
                const s = 1 - (slice / this.slices) / ampS;
                const t = (stack / this.stacks) / ampT;
                this.texCoords.push(s, t);
            }
        }
        
        this.updateTexCoordsGLBuffers();
    }
} 