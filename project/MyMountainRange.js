import { CGFobject, CGFtexture } from '../lib/CGF.js';
import { MyMountain } from './MyMountain.js';

/**
 * MyMountainRange - Creates a range of mountains in the background
 * @constructor
 * @param {CGFscene} scene - Reference to MyScene object
 * @param {number} count - Number of mountains in the range
 * @param {number} width - Total width of the mountain range
 * @param {number} depth - Depth of the mountain range
 * @param {CGFtexture} rockTexture - Texture for the mountains
 */
export class MyMountainRange extends CGFobject {
    constructor(scene, count = 8, width = 200, depth = 30, rockTexture = null) {
        super(scene);
        
        this.count = count;
        this.width = width;
        this.depth = depth;
        this.rockTexture = rockTexture;
        
        // Create the mountains
        this.createMountains();
    }
    
    /**
     * Create mountains with random parameters
     */
    createMountains() {
        this.mountains = [];
        
        for (let i = 0; i < this.count; i++) {
            // Calculate position along the range
            const x = (i / (this.count - 1) * this.width) - (this.width / 2);
            
            // Add some randomness to z position
            const z = -this.depth - (Math.random() * this.depth * 0.5);
            
            // Random mountain parameters
            const height = 25 + Math.random() * 35; // 25 to 60 units tall
            const baseRadius = 10 + Math.random() * 15; // 10 to 25 units radius
            
            // Create the mountain
            const mountain = {
                position: [x, 0, z],
                mountain: new MyMountain(
                    this.scene,
                    height,
                    baseRadius,
                    this.rockTexture
                )
            };
            
            this.mountains.push(mountain);
        }
        
        // Add some smaller mountains in between for more natural look
        const smallMountainsCount = this.count - 1;
        for (let i = 0; i < smallMountainsCount; i++) {
            // Calculate position between main mountains
            const x = ((i + 0.5) / (this.count - 1) * this.width) - (this.width / 2);
            
            // Add some randomness to z position (further back)
            const z = -this.depth - (Math.random() * this.depth * 0.8);
            
            // Random mountain parameters (smaller)
            const height = 15 + Math.random() * 25; // 15 to 40 units tall
            const baseRadius = 8 + Math.random() * 12; // 8 to 20 units radius
            
            // Create the mountain
            const mountain = {
                position: [x, 0, z],
                mountain: new MyMountain(
                    this.scene,
                    height,
                    baseRadius,
                    this.rockTexture
                )
            };
            
            this.mountains.push(mountain);
        }
    }
    
    /**
     * Display the mountain range
     */
    display() {
        for (const mountain of this.mountains) {
            this.scene.pushMatrix();
            this.scene.translate(mountain.position[0], mountain.position[1], mountain.position[2]);
            mountain.mountain.display();
            this.scene.popMatrix();
        }
    }
} 