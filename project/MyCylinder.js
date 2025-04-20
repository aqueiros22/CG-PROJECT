import { CGFobject } from '../lib/CGF.js';

/**
 * MyCylinder
 * @constructor
 * @param {CGFscene} scene - Reference to MyScene object
 * @param {integer} slices - number of slices around the cylinder
 * @param {integer} stacks - number of stacks along the cylinder height
 * @param {boolean} taper - whether to taper the cylinder (smaller at the top)
 */
export class MyCylinder extends CGFobject {
    constructor(scene, slices, stacks, taper = false) {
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

        var alphaAng = 2 * Math.PI / this.slices;

        for (var i = 0; i <= this.stacks; i++) {
            var stackHeight = i / this.stacks;
            var radius = 1;
            
            // If taper is true, reduce radius as we go up
            if (this.taper) {
                radius = 1 - 0.5 * stackHeight; // Top radius is half of bottom radius
            }

            for (var j = 0; j <= this.slices; j++) {
                var sa = Math.sin(alphaAng * j);
                var ca = Math.cos(alphaAng * j);

                this.vertices.push(radius * ca, stackHeight, radius * sa);
                
                // Calculate normal - for tapered cylinder, normals aren't perpendicular to the axis
                var nx = ca;
                var ny = 0;
                var nz = sa;
                
                if (this.taper) {
                    // Adjust normal for tapered cylinder
                    var taper_angle = Math.atan(0.5 / this.stacks); // Angle of taper
                    ny = Math.sin(taper_angle);
                    
                    // Normalize
                    var len = Math.sqrt(nx*nx + ny*ny + nz*nz);
                    nx /= len;
                    ny /= len;
                    nz /= len;
                }
                
                this.normals.push(nx, ny, nz);
                
                // Texture coordinates
                this.texCoords.push(j / this.slices, 1 - stackHeight);
            }
        }

        // Indices
        for (var i = 0; i < this.stacks; i++) {
            for (var j = 0; j < this.slices; j++) {
                var a = i * (this.slices + 1) + j;
                var b = i * (this.slices + 1) + j + 1;
                var c = (i + 1) * (this.slices + 1) + j + 1;
                var d = (i + 1) * (this.slices + 1) + j;

                this.indices.push(a, b, d);
                this.indices.push(b, c, d);
            }
        }

        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }
} 