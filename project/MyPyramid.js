import {CGFobject} from '../lib/CGF.js';
/**
* MyPyramid
* @constructor
 * @param scene - Reference to MyScene object
 * @param slices - number of divisions around the Y axis
 * @param stacks - number of divisions along the Y axis
*/
export class MyPyramid extends CGFobject {
    constructor(scene, slices = 6, stacks = 1) {
        super(scene);
        this.slices = slices;
        this.stacks = stacks;
        this.initBuffers();
    }
    
    initBuffers() {
        this.vertices = [];
        this.indices = [];
        this.normals = [];
        this.texCoords = [];

        var ang = 0;
        var alphaAng = 2*Math.PI/this.slices;

        // Create the side faces of the pyramid
        for(var i = 0; i < this.slices; i++){
            // All vertices have to be declared for a given face
            // even if they are shared with others, as the normals 
            // in each face will be different

            var sa=Math.sin(ang);
            var saa=Math.sin(ang+alphaAng);
            var ca=Math.cos(ang);
            var caa=Math.cos(ang+alphaAng);

            this.vertices.push(0,1,0);
            this.vertices.push(ca, 0, -sa);
            this.vertices.push(caa, 0, -saa);

            // triangle normal computed by cross product of two edges
            var normal= [
                saa-sa,
                ca*saa-sa*caa,
                caa-ca
            ];

            // normalization
            var nsize=Math.sqrt(
                normal[0]*normal[0]+
                normal[1]*normal[1]+
                normal[2]*normal[2]
                );
            normal[0]/=nsize;
            normal[1]/=nsize;
            normal[2]/=nsize;

            // push normal once for each vertex of this triangle
            this.normals.push(...normal);
            this.normals.push(...normal);
            this.normals.push(...normal);

            // Add texture coordinates - apply full texture to each face
            // Top vertex
            this.texCoords.push(0.5, 0.0);
            // Bottom left vertex
            this.texCoords.push(0.0, 1.0);
            // Bottom right vertex
            this.texCoords.push(1.0, 1.0);

            this.indices.push(3*i, (3*i+1), (3*i+2));

            ang+=alphaAng;
        }

        // Create the base (bottom face) of the pyramid
        // We'll create a separate set of vertices for the base to ensure correct normals
        const baseStartIndex = this.vertices.length / 3;
        
        // Add vertices for the base perimeter first (in reverse order for correct winding)
        ang = 0;
        for(var i = 0; i < this.slices; i++) {
            var sa = Math.sin(ang);
            var ca = Math.cos(ang);
            
            this.vertices.push(ca, 0, -sa);
            this.normals.push(0, -1, 0); // Normal pointing down
            
            // Calculate texture coordinates for the base
            // Map each vertex to a position on a circle in texture space
            const u = 0.5 + 0.5 * ca;
            const v = 0.5 + 0.5 * sa;
            this.texCoords.push(u, v);
            
            ang += alphaAng;
        }
        
        // Add center vertex for the base
        const centerIndex = baseStartIndex + this.slices;
        this.vertices.push(0, 0, 0);
        this.normals.push(0, -1, 0); // Normal pointing down
        this.texCoords.push(0.5, 0.5); // Center of texture
        
        // Add indices for the base triangles - using reverse winding order
        for(var i = 0; i < this.slices; i++) {
            this.indices.push(
                centerIndex,
                baseStartIndex + ((i + 1) % this.slices),
                baseStartIndex + i
            );
        }

        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }
    
    /**
     * Called when user interacts with GUI to change object's complexity.
     * @param {integer} complexity - changes number of slices
     */
    updateBuffers(complexity){
        this.slices = 3 + Math.round(9 * complexity); //complexity varies 0-1, so slices varies 3-12

        // reinitialize buffers
        this.initBuffers();
        this.initNormalVizBuffers();
    }
}


