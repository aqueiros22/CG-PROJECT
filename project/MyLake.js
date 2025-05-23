import { CGFobject, CGFappearance, CGFshader, CGFtexture } from '../lib/CGF.js';

/**
 * MyLake - A lake with animated water surface and irregular shape
 * @constructor
 * @param {CGFscene} scene - Reference to MyScene object
 * @param {number} width - Approximate width of the lake
 * @param {number} length - Approximate length of the lake
 * @param {Array} position - Position of the lake center [x, y, z]
 */
export class MyLake extends CGFobject {
    constructor(scene, width = 30, length = 30, position = [0, 0.1, 60]) {
        super(scene);
        this.width = width;
        this.length = length;
        this.position = position;
        
        // Create irregular lake surface
        this.initBuffers();
        
        // Load textures
        this.waterTexture = new CGFtexture(this.scene, 'textures/water.jpg');
        this.waterMap = new CGFtexture(this.scene, 'textures/waterMap.jpg');
        
        // Create water material
        this.waterMaterial = new CGFappearance(this.scene);
        this.waterMaterial.setAmbient(0.2, 0.2, 0.4, 1.0);
        this.waterMaterial.setDiffuse(0.4, 0.4, 0.8, 1.0);
        this.waterMaterial.setSpecular(0.7, 0.7, 1.0, 1.0);
        this.waterMaterial.setShininess(50.0);
        this.waterMaterial.setTexture(this.waterTexture);
        this.waterMaterial.setTextureWrap('CLAMP_TO_EDGE', 'CLAMP_TO_EDGE');
        
        // Create water shader
        this.waterShader = new CGFshader(this.scene.gl, 'shaders/water.vert', 'shaders/water.frag');
        
        // Set shader uniforms
        this.waterShader.setUniformsValues({ 
            uSampler: 0,
            uSamplerMap: 1,
            timeFactor: 0,
            distortionScale: 0.05
        });
        
        // Animation properties
        this.lastTime = 0;
    }
    
    /**
     * Initialize the lake's irregular shape with more natural features
     */
    initBuffers() {
        // Define the number of segments for the lake
        const segments = 30; // Increased for more detail
        
        // Arrays to store vertex data
        this.vertices = [];
        this.indices = [];
        this.normals = [];
        this.texCoords = [];
        
        // Create a grid of vertices with natural lake features
        for (let z = 0; z <= segments; z++) {
            for (let x = 0; x <= segments; x++) {
                // Calculate normalized position (0 to 1)
                const u = x / segments;
                const v = z / segments;
                
                // Calculate distance from center (0 to 1)
                const centerX = 0.5;
                const centerZ = 0.5;
                const dx = u - centerX;
                const dz = v - centerZ;
                const distFromCenter = Math.sqrt(dx * dx + dz * dz) * 2; // 0 at center, 1 at corners
                
                // Base shape - start with an oval rather than a circle
                const ovalFactor = 1.2; // Elongate in one direction
                const adjustedDist = Math.sqrt((dx * dx) + (dz * dz * ovalFactor * ovalFactor)) * 2;
                
                // Create irregular edge with multiple frequencies of noise
                let edgeNoise = 0;
                
                // Apply different noise patterns based on position
                if (distFromCenter > 0.4) {
                    // Calculate angle around center for directional features
                    const angle = Math.atan2(dz, dx);
                    
                    // Create a few larger coves/peninsulas
                    const largeCoves = 0.25 * Math.sin(angle * 3 + 1.5) * Math.pow((distFromCenter - 0.4) / 0.6, 1.5);
                    
                    // Add medium-sized shoreline variations
                    const mediumVariations = 0.15 * Math.sin(angle * 5 + 2.3) * Math.sin(u * 6 + v * 7) * 
                                            Math.pow((distFromCenter - 0.4) / 0.6, 1.2);
                    
                    // Add small detailed variations along the shore
                    const smallDetails = 0.08 * Math.sin(u * 17 + v * 19) * Math.cos(angle * 8) * 
                                        Math.pow((distFromCenter - 0.4) / 0.6, 0.8);
                    
                    // Create a few special features like small islands or deep coves
                    const specialFeatures = 0.2 * Math.pow(Math.sin(angle * 2 + 0.5), 2) * 
                                            Math.pow(Math.cos(u * 4 + v * 5), 2) * 
                                            (distFromCenter > 0.7 ? Math.pow((distFromCenter - 0.7) / 0.3, 0.7) : 0);
                    
                    // Combine all noise patterns
                    edgeNoise = largeCoves + mediumVariations + smallDetails + specialFeatures;
                    
                    // Ensure the lake doesn't get too small in any area
                    edgeNoise = Math.min(edgeNoise, 0.5);
                }
                
                // Apply the displacement to create irregular shape
                // Use the adjusted distance for the oval base shape
                let scaleFactor = 1.0;
                if (adjustedDist > 0.8) {
                    // Fade out vertices beyond the edge to create a smooth boundary
                    scaleFactor = Math.max(0, 1.0 - (adjustedDist - 0.8) * 5);
                }
                
                // Map from [0,1] to [-width/2, width/2] and [-length/2, length/2]
                const xPos = (u - 0.5) * this.width * (1 + edgeNoise) * scaleFactor;
                const zPos = (v - 0.5) * this.length * (1 + edgeNoise) * scaleFactor;
                
                // Add vertex
                this.vertices.push(xPos, 0, zPos);
                
                // All normals point up for water surface
                this.normals.push(0, 1, 0);
                
                // Texture coordinates - vary based on position for more natural look
                // Add some distortion to texture coords for more natural water appearance
                const texU = u;
                const texV = v;
                this.texCoords.push(texU, texV);
            }
        }
        
        // Create triangles from the grid
        for (let z = 0; z < segments; z++) {
            for (let x = 0; x < segments; x++) {
                const topLeft = z * (segments + 1) + x;
                const topRight = topLeft + 1;
                const bottomLeft = (z + 1) * (segments + 1) + x;
                const bottomRight = bottomLeft + 1;
                
                // Create two triangles for each grid cell
                this.indices.push(topLeft, bottomLeft, topRight);
                this.indices.push(topRight, bottomLeft, bottomRight);
            }
        }
        
        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }
    
    /**
     * Update water animation
     * @param {number} t - Current time in milliseconds
     */
    update(t) {
        this.scene.setActiveShader(this.waterShader);

        // Update time factor for water animation
        this.waterShader.setUniformsValues({ timeFactor: t / 1000 % 1000 });

        this.scene.setActiveShader(this.scene.defaultShader);
    }
    
    /**
     * Display the lake
     */
    display() {
        this.scene.pushMatrix();
        
        // Position the lake
        this.scene.translate(this.position[0], this.position[1], this.position[2]);
        
        // Apply water material and shader
        this.waterMaterial.apply();
        
        // Activate water shader
        this.scene.setActiveShader(this.waterShader);
        
        // Bind textures
        this.waterTexture.bind(0);
        this.waterMap.bind(1);
        
        // Display the lake surface
        this.scene.gl.frontFace(this.scene.gl.CCW);
        this.drawElements(this.primitiveType);
        
        // Restore default shader
        this.scene.setActiveShader(this.scene.defaultShader);
        
        this.scene.popMatrix();
    }
} 