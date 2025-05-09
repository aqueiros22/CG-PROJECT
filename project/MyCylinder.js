import { CGFobject } from '../lib/CGF.js';

/**
 * MyCylinder - Improved cylinder implementation with proper face rendering
 * @constructor
 * @param {CGFscene} scene - Reference to MyScene object
 * @param {integer} slices - number of slices around the cylinder
 * @param {integer} stacks - number of stacks along the cylinder height
 * @param {boolean} taper - whether to taper the cylinder (smaller at the top)
 */
export class MyCylinder extends CGFobject {
    constructor(scene, slices = 16, stacks = 8, taper = false) {
        super(scene);
        this.slices = slices;
        this.stacks = stacks;
        this.taper = taper;
        this.initBuffers();
    }

    initBuffers() {
        this.vertices = [];
        this.indices = [];
        this.normals = [];
        this.texCoords = [];

        const alphaAng = 2 * Math.PI / this.slices;

        // Generate vertices, normals, and texture coordinates
        for (let stack = 0; stack <= this.stacks; stack++) {
            const stackHeight = stack / this.stacks;
            let radius = 1;
            
            // If taper is true, reduce radius as we go up
            if (this.taper) {
                radius = 1 - 0.5 * stackHeight; // Top radius is half of bottom radius
            }

            for (let slice = 0; slice <= this.slices; slice++) {
                const alpha = slice * alphaAng;
                const sa = Math.sin(alpha);
                const ca = Math.cos(alpha);

                // Vertex position
                const x = radius * ca;
                const y = stackHeight;
                const z = radius * sa;
                this.vertices.push(x, y, z);
                
                // Normal vector - pointing outward from the cylinder axis
                // For tapered cylinder, adjust normal direction
                let nx = ca;
                let ny = 0;
                let nz = sa;
                
                if (this.taper) {
                    // Calculate the angle of the taper
                    const taperAngle = Math.atan(0.5 / this.stacks);
                    // Adjust normal for tapered surface
                    ny = Math.sin(taperAngle);
                    
                    // Normalize the normal vector
                    const len = Math.sqrt(nx*nx + ny*ny + nz*nz);
                    nx /= len;
                    ny /= len;
                    nz /= len;
                }
                
                this.normals.push(nx, ny, nz);
                
                // Texture coordinates
                this.texCoords.push(slice / this.slices, 1 - stackHeight);
            }
        }

        // Generate indices for triangles
        for (let stack = 0; stack < this.stacks; stack++) {
            for (let slice = 0; slice < this.slices; slice++) {
                const current = stack * (this.slices + 1) + slice;
                const next = current + 1;
                const nextStack = current + (this.slices + 1);
                const nextStackNext = nextStack + 1;
                
                // Front-facing triangles
                this.indices.push(current, next, nextStack);
                this.indices.push(next, nextStackNext, nextStack);
                
                // Back-facing triangles (reversed winding order)
                this.indices.push(current, nextStack, next);
                this.indices.push(next, nextStack, nextStackNext);
            }
        }

        // Add top and bottom caps
        const radius = 1;
        this.addCaps(radius);

        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }

    /**
     * Add top and bottom caps to the cylinder
     * @param {number} radius - Radius of the cylinder
     */
    addCaps(radius) {
        radius = 1;
        const baseVertexCount = this.vertices.length / 3;
        const alphaAng = 2 * Math.PI / this.slices;
        
        // Bottom cap (center point + points around the edge)
        // Center point
        this.vertices.push(0, 0, 0);
        this.normals.push(0, -1, 0);
        this.texCoords.push(0.5, 0.5);
        
        // Points around the edge
        for (let slice = 0; slice <= this.slices; slice++) {
            const alpha = slice * alphaAng;
            const x = Math.cos(alpha);
            const z = Math.sin(alpha);
            
            this.vertices.push(x, 0, z);
            this.normals.push(0, -1, 0);
            this.texCoords.push(0.5 + 0.5 * x, 0.5 + 0.5 * z);
        }
        
        // Bottom cap indices
        for (let slice = 0; slice < this.slices; slice++) {
            this.indices.push(
                baseVertexCount,
                baseVertexCount + slice + 1,
                baseVertexCount + slice + 2
            );
        }
        
        // Top cap (center point + points around the edge)
        const topBaseVertexCount = this.vertices.length / 3;
        const topRadius = this.taper ? 0.5 : 1; // If tapered, top radius is half
        
        // Center point
        this.vertices.push(0, 1, 0);
        this.normals.push(0, 1, 0);
        this.texCoords.push(0.5, 0.5);
        
        // Points around the edge
        for (let slice = 0; slice <= this.slices; slice++) {
            const alpha = slice * alphaAng;
            const x = topRadius * Math.cos(alpha);
            const z = topRadius * Math.sin(alpha);
            
            this.vertices.push(x, 1, z);
            this.normals.push(0, 1, 0);
            this.texCoords.push(0.5 + 0.5 * x / topRadius, 0.5 - 0.5 * z / topRadius);
        }
        
        // Top cap indices (reverse winding order compared to bottom cap)
        for (let slice = 0; slice < this.slices; slice++) {
            this.indices.push(
                topBaseVertexCount,
                topBaseVertexCount + slice + 2,
                topBaseVertexCount + slice + 1
            );
        }
    }

    /**
     * Update texture coordinates based on length and diameter
     * @param {number} length - Length of the cylinder
     * @param {number} diameter - Diameter of the cylinder
     */
    updateTexCoords(length, diameter) {
        // Calculate how many times to repeat the texture
        const circumference = Math.PI * diameter;
        
        // Create new texture coordinates array
        this.texCoords = [];
        
        // Generate texture coordinates for the cylinder body
        for (let stack = 0; stack <= this.stacks; stack++) {
            const stackHeight = stack / this.stacks;
            
            for (let slice = 0; slice <= this.slices; slice++) {
                // Map texture coordinates based on physical dimensions
                const s = slice / this.slices;
                const t = 1 - stackHeight;
                
                this.texCoords.push(s, t);
            }
        }
        
        // Add texture coordinates for the caps
        const alphaAng = 2 * Math.PI / this.slices;
        
        // Bottom cap
        this.texCoords.push(0.5, 0.5); // Center
        
        for (let slice = 0; slice <= this.slices; slice++) {
            const alpha = slice * alphaAng;
            const x = Math.cos(alpha);
            const z = Math.sin(alpha);
            this.texCoords.push(0.5 + 0.5 * x, 0.5 + 0.5 * z);
        }
        
        // Top cap
        this.texCoords.push(0.5, 0.5); // Center
        
        const topRadius = this.taper ? 0.5 : 1;
        for (let slice = 0; slice <= this.slices; slice++) {
            const alpha = slice * alphaAng;
            const x = Math.cos(alpha);
            const z = Math.sin(alpha);
            this.texCoords.push(0.5 + 0.5 * x, 0.5 - 0.5 * z);
        }
        
        // Update the texture coordinates in the WebGL buffers
        this.updateTexCoordsGLBuffers();
    }
} 