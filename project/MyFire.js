import { CGFobject, CGFappearance, CGFtexture, CGFshader } from '../lib/CGF.js';
import { MyPyramid } from './MyPyramid.js';
import { MySmoke } from './MySmoke.js';

/**
 * MyFire - Represents a forest fire with animated flames
 * @constructor
 * @param {CGFscene} scene - Reference to MyScene object
 * @param {Array} position - Position of the fire [x, y, z]
 * @param {number} size - Size of the fire area
 * @param {number} intensity - Intensity of the fire (1-10)
 */
export class MyFire extends CGFobject {
    constructor(scene, position = [0, 0, 0], size = 5, intensity = 5) {
        super(scene);
        this.position = position;
        this.size = size;
        this.intensity = intensity;
        this.isActive = true; // Fire is active by default
        
        // Extinguishing properties
        this.isExtinguishing = false;
        this.extinguishStartTime = 0;
        
        // Create fire materials and textures
        this.initMaterials();
        
        // Create flame primitive
        this.flamePrimitive = new MyPyramid(this.scene, 4, 1);
        
        // Generate flames
        this.generateFlames();
        
        // Animation properties
        this.lastTime = 0;
        
        // Smoke effect
        this.smoke = null;
    }
    
    /**
     * Initialize materials and textures for the fire
     */
    initMaterials() {
        // Fire material (bright orange/red with emission)
        this.fireMaterial = new CGFappearance(this.scene);
        this.fireMaterial.setAmbient(0.8, 0.2, 0.0, 1.0);
        this.fireMaterial.setDiffuse(1.0, 0.3, 0.0, 1.0);
        this.fireMaterial.setSpecular(1.0, 0.6, 0.0, 1.0);
        this.fireMaterial.setShininess(100);
        this.fireMaterial.setEmission(0.8, 0.2, 0.0, 0.8); // Emissive component for glow
        
        // Load fire texture
        this.fireTexture = new CGFtexture(this.scene, 'textures/fire.jpg');
        this.fireMaterial.setTexture(this.fireTexture);
        
        // Smoke material (gray with transparency)
        this.smokeMaterial = new CGFappearance(this.scene);
        this.smokeMaterial.setAmbient(0.5, 0.5, 0.5, 0.7);
        this.smokeMaterial.setDiffuse(0.7, 0.7, 0.7, 0.7);
        this.smokeMaterial.setSpecular(0.2, 0.2, 0.2, 0.7);
        this.smokeMaterial.setShininess(5);
        
        // Load smoke texture
        this.smokeTexture = new CGFtexture(this.scene, 'textures/smoke.jpg');
        this.smokeMaterial.setTexture(this.smokeTexture);

        this.fireshader = new CGFshader(this.scene.gl, 'shaders/fire.vert', 'shaders/fire.frag');
        this.fireshader.setUniformsValues({ uTime: 0, uSampler: 0 });
        
    }
    
    /**
     * Generate flame objects with random properties
     */
    generateFlames() {
        this.flames = [];
        const numFlames = this.intensity * 10; // More flames for higher intensity
        
        for (let i = 0; i < numFlames; i++) {
            // Random position within fire area
            const offsetX = (Math.random() - 0.5) * this.size;
            const offsetZ = (Math.random() - 0.5) * this.size;
            
            // Random height and width for the flame
            const height = 1 + Math.random() * 3 * (this.intensity / 5);
            const width = 0.5 + Math.random() * 1.5;
            
            // Random rotation around Y axis
            const rotation = Math.random() * Math.PI * 2;
            
            // Random animation phase
            const phase = Math.random() * Math.PI * 2;
            const speed = 2 + Math.random() * 3;
            
            // Create flame object
            const flame = {
                position: [
                    this.position[0] + offsetX,
                    this.position[1],
                    this.position[2] + offsetZ
                ],
                height: height,
                width: width,
                rotation: rotation,
                phase: phase,
                speed: speed,
                currentHeight: height,
                currentWidth: width
            };
            
            this.flames.push(flame);
        }
    }
    
    /**
     * Update fire animation
     * @param {number} t - Current time in milliseconds
     */
    update(t) {
        // Update smoke if it exists
        if (this.smoke && this.smoke.isActive) {
            this.smoke.update(t);
        }
        
        // Calculate time delta
        if (this.lastTime === 0) {
            this.lastTime = t;
            return;
        }
        
        const deltaTime = t - this.lastTime;
        this.lastTime = t;
        
        // Handle fire extinguishing with delay
        if (this.isExtinguishing) {
            const extinguishElapsedTime = t - this.extinguishStartTime;
            
            // After 3 seconds (3000ms), fully extinguish the fire
            if (extinguishElapsedTime >= 3000) {
                this.isActive = false;
                this.isExtinguishing = false;
                console.log("Fire fully extinguished after delay!");
            } else {
                // During the 3-second delay, gradually reduce the fire intensity
                const reductionFactor = 1 - (extinguishElapsedTime / 3000);
                
                // Update flames to show gradual extinguishing
                for (const flame of this.flames) {
                    flame.currentHeight = flame.height * reductionFactor * (0.8 + 0.2 * Math.sin(t/1000 * flame.speed + flame.phase));
                    flame.currentWidth = flame.width * reductionFactor * (0.9 + 0.1 * Math.cos(t/800 * flame.speed + flame.phase));
                }
                
                return; // Skip normal flame animation during extinguishing
            }
        }
        
        // Normal flame animation (only if fire is active and not extinguishing)
        if (this.isActive) {
            // Update each flame
            for (const flame of this.flames) {
                // Animate flame height using sine wave
                flame.currentHeight = flame.height * (0.8 + 0.2 * Math.sin(t/1000 * flame.speed + flame.phase));
                
                // Animate flame width
                flame.currentWidth = flame.width * (0.9 + 0.1 * Math.cos(t/800 * flame.speed + flame.phase));
            }
        }
    }
    
    /**
     * Extinguish the fire
     */
    extinguish() {
        if (this.isActive) {
            console.log("Fire being extinguished!");
            
            // Start the extinguishing process
            this.isExtinguishing = true;
            this.extinguishStartTime = this.lastTime;
            
            // Create smoke effect immediately
            this.createSmokeEffect();
            
            // The fire will be fully extinguished after the delay in the update method
        }
    }
    
    /**
     * Create smoke effect when fire is extinguished
     */
    createSmokeEffect() {
        // Create a new smoke effect at the fire's position
        this.smoke = new MySmoke(this.scene, this.position, this.size * 1.5, 4000);
        this.smoke.start(this.lastTime);
    }
    
    /**
     * Check if a point is over the fire
     * @param {Array} point - Point to check [x, z]
     * @returns {boolean} True if point is over fire
     */
    isPointOverFire(point) {
        if (!this.isActive) return false;
        
        // Log positions for debugging
        console.log("Fire position:", this.position);
        console.log("Helicopter position:", point);
        
        const dx = point[0] - this.position[0];
        const dz = point[2] - this.position[2];
        const distanceSquared = dx*dx + dz*dz;
        
        // Increase detection radius for better usability
        const detectionRadius = this.size;
        
        // Check if point is within fire area
        const isOver = distanceSquared <= (detectionRadius * detectionRadius);
        console.log("Distance squared:", distanceSquared);
        console.log("Detection threshold:", detectionRadius * detectionRadius);
        console.log("Is over fire:", isOver);
        
        return isOver;
    }
    
    /**
     * Display the fire
     */
    display() {
        // Display smoke if it exists
        if (this.smoke && this.smoke.isActive) {
            this.smoke.display();
        }
        if (!this.isActive) return;

        // Apply fire material
        this.fireMaterial.apply();

        // Ativar o shader de fogo antes de desenhar as chamas
        this.scene.setActiveShader(this.fireshader);
        this.fireTexture.bind(0);
        this.fireshader.setUniformsValues({ uTime: performance.now() / 1000.0 });

        // Draw each flame as a pyramid
        for (const flame of this.flames) {
            this.scene.pushMatrix();
            this.scene.translate(flame.position[0], flame.position[1], flame.position[2]);
            this.scene.rotate(flame.rotation, 0, 1, 0);
            this.scene.scale(flame.currentWidth, flame.currentHeight, flame.currentWidth);
            this.flamePrimitive.display();
            this.scene.popMatrix();
        }

        // Restaurar shader padrão
        this.scene.setActiveShader(this.scene.defaultShader);
    }
}