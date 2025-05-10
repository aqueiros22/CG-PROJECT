import { CGFobject, CGFappearance, CGFtexture } from '../lib/CGF.js';
import { MyPyramid } from './MyPyramid.js';

/**
 * MyMountain - Creates a mountain with rock texture
 * @constructor
 * @param {CGFscene} scene - Reference to MyScene object
 * @param {number} height - Height of the mountain
 * @param {number} baseRadius - Radius of the mountain base
 * @param {CGFtexture} rockTexture - Texture for the mountain
 */
export class MyMountain extends CGFobject {
    constructor(scene, height = 30, baseRadius = 15, rockTexture = null) {
        super(scene);
        
        this.height = height;
        this.baseRadius = baseRadius;
        this.rockTexture = rockTexture;
        
        // Create a pyramid with random number of sides (8-16)
        const sides = 8 + Math.floor(Math.random() * 9); // 8 to 16 sides
        this.mountain = new MyPyramid(scene, sides, 1);
        
        // Initialize materials
        this.initMaterials();
    }
    
    /**
     * Initialize materials for the mountain
     */
    initMaterials() {
        // Mountain material
        this.mountainMaterial = new CGFappearance(this.scene);
        
        // Set material properties for rock
        this.mountainMaterial.setAmbient(0.4, 0.4, 0.4, 1.0);
        this.mountainMaterial.setDiffuse(0.6, 0.6, 0.6, 1.0);
        this.mountainMaterial.setSpecular(0.2, 0.2, 0.2, 1.0);
        this.mountainMaterial.setShininess(10.0);
        
        // Apply rock texture if provided
        if (this.rockTexture) {
            this.mountainMaterial.setTexture(this.rockTexture);
            this.mountainMaterial.setTextureWrap('REPEAT', 'REPEAT');
        }
    }
    
    /**
     * Display the mountain
     */
    display() {
        this.scene.pushMatrix();
        
        // Scale to the desired size
        this.scene.scale(this.baseRadius, this.height, this.baseRadius);
        
        // Apply mountain material
        this.mountainMaterial.apply();
        
        // Display the mountain
        this.mountain.display();
        
        this.scene.popMatrix();
    }
} 