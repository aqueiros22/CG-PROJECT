import { CGFobject, CGFappearance, CGFtexture } from '../lib/CGF.js';
import { MySphere } from './MyWaterSphere.js';

/**
 * MyWaterDrops - Creates animated water drops falling from the helicopter
 * @constructor
 * @param {CGFscene} scene - Reference to MyScene object
 * @param {Array} position - Starting position of the water drops [x, y, z]
 * @param {number} duration - Duration of the animation in milliseconds
 */
export class MyWaterDrops extends CGFobject {
    constructor(scene, position = [0, 0, 0], duration = 2000) {
        super(scene);
        this.position = position;
        this.duration = duration;
        this.isActive = false;
        
        // Create water drop primitive
        this.dropPrimitive = new MySphere(this.scene, 8, 8);
        
        // Create water material
        this.waterMaterial = new CGFappearance(this.scene);
        this.waterMaterial.setAmbient(0.2, 0.4, 0.8, 0.9);
        this.waterMaterial.setDiffuse(0.3, 0.6, 0.9, 0.9);
        this.waterMaterial.setSpecular(0.8, 0.8, 0.8, 0.9);
        this.waterMaterial.setShininess(50.0);
        
        // Load water texture if available
        this.waterTexture = new CGFtexture(this.scene, 'textures/water.jpg');
        this.waterMaterial.setTexture(this.waterTexture);
        
        // Animation properties
        this.startTime = 0;
        this.lastTime = 0;
        
        // Generate water drops
        this.generateDrops();
    }
    
    /**
     * Generate water drops with random properties
     */
    generateDrops() {
        this.drops = [];
        const numDrops = 30; // Number of water drops
        
        for (let i = 0; i < numDrops; i++) {
            // Random position offset within bucket area
            const offsetX = (Math.random() - 0.5) * 1.5;
            const offsetZ = (Math.random() - 0.5) * 1.5;
            
            // Random size for the drop
            const size = 0.2 + Math.random() * 0.3;
            
            // Random fall speed
            const fallSpeed = 9.8 + Math.random() * 5;
            
            // Random horizontal spread velocity
            const spreadX = (Math.random() - 0.5) * 3;
            const spreadZ = (Math.random() - 0.5) * 3;
            
            // Random start delay (staggered drops)
            const startDelay = Math.random() * 500; // Up to 0.5 seconds delay
            
            // Create drop object
            const drop = {
                position: [
                    this.position[0] + offsetX,
                    this.position[1],
                    this.position[2] + offsetZ
                ],
                size: size,
                fallSpeed: fallSpeed,
                spreadX: spreadX,
                spreadZ: spreadZ,
                startDelay: startDelay,
                active: false,
                timeActive: 0
            };
            
            this.drops.push(drop);
        }
    }
    
    /**
     * Start the water drop animation
     * @param {number} t - Current time in milliseconds
     * @param {Array} position - Starting position for the drops
     */
    start(t, position) {
        this.position = position;
        this.startTime = t;
        this.isActive = true;
        
        // Reset and reposition all drops
        for (const drop of this.drops) {
            const offsetX = (Math.random() - 0.5) * 1.5;
            const offsetZ = (Math.random() - 0.5) * 1.5;
            
            drop.position = [
                this.position[0] + offsetX,
                this.position[1],
                this.position[2] + offsetZ
            ];
            
            drop.active = false;
            drop.timeActive = 0;
        }
        
        console.log("Water drops animation started at position:", position);
    }
    
    /**
     * Update water drops animation
     * @param {number} t - Current time in milliseconds
     */
    update(t) {
        if (!this.isActive) return;
        
        // Calculate elapsed time
        const elapsedTime = t - this.startTime;
        
        // Check if animation duration has expired
        if (elapsedTime > this.duration) {
            this.isActive = false;
            return;
        }
        
        // Calculate time delta
        const deltaTime = t - (this.lastTime || t);
        this.lastTime = t;
        
        // Update each drop
        for (const drop of this.drops) {
            // Check if drop should be active yet
            if (!drop.active && elapsedTime > drop.startDelay) {
                drop.active = true;
            }
            
            if (drop.active) {
                // Track how long this drop has been active
                drop.timeActive += deltaTime;
                
                // Calculate gravity effect (accelerating fall)
                const gravity = 9.8; // m/s²
                const timeInSeconds = drop.timeActive / 750;
                const fallDistance = 0.5 * gravity * timeInSeconds * timeInSeconds;
                
                // Move drop downward with gravity
                drop.position[1] = this.position[1] - fallDistance;
                
                // Apply horizontal spread
                drop.position[0] += drop.spreadX * (deltaTime / 1000);
                drop.position[2] += drop.spreadZ * (deltaTime / 1000);
                
                // Deactivate drops that hit the ground
                if (drop.position[1] <= -13) {
                    drop.active = false;
                }
            }
        }
    }
    
    /**
     * Display the water drops
     */
    display() {
        if (!this.isActive) return;
        
        // Enable blending for transparency
        this.scene.gl.enable(this.scene.gl.BLEND);
        this.scene.gl.blendFunc(this.scene.gl.SRC_ALPHA, this.scene.gl.ONE_MINUS_SRC_ALPHA);
        
        // Apply water material
        this.waterMaterial.apply();
        
        // Draw each active water drop
        for (const drop of this.drops) {
            if (drop.active) {
                this.scene.pushMatrix();
                
                // Position the drop
                this.scene.translate(drop.position[0], drop.position[1], drop.position[2]);
                
                // Scale the drop
                this.scene.scale(drop.size, drop.size, drop.size);
                
                // Draw water drop using sphere primitive
                this.dropPrimitive.display();
                
                this.scene.popMatrix();
            }
        }
        
        // Disable blending
        this.scene.gl.disable(this.scene.gl.BLEND);
    }
} 