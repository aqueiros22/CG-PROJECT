import { CGFobject, CGFappearance, CGFtexture, CGFshader } from '../lib/CGF.js';
import { MySphere } from './MySphere.js';

/**
 * MySmoke - Represents smoke particles rising from an extinguished fire
 * @constructor
 * @param {CGFscene} scene - Reference to MyScene object
 * @param {Array} position - Position of the smoke origin [x, y, z]
 * @param {number} size - Size of the smoke area
 * @param {number} duration - Duration of the smoke effect in milliseconds
 */
export class MySmoke extends CGFobject {
    constructor(scene, position = [0, 0, 0], size = 5, duration = 10000) {
        super(scene);
        this.position = position;
        this.size = size;
        this.duration = duration;
        this.isActive = true;
        
        // Create smoke materials and textures
        this.initMaterials();
        
        // Create smoke primitive
        this.smokePrimitive = new MySphere(this.scene, 16, 8);
        
        // Generate smoke particles
        this.generateParticles();
        
        // Animation properties
        this.startTime = 0;
        this.lastTime = 0;
    }
    
    /**
     * Initialize materials and textures for the smoke
     */
    initMaterials() {
        // Smoke material (gray with transparency)
        this.smokeMaterial = new CGFappearance(this.scene);
        this.smokeMaterial.setAmbient(0.5, 0.5, 0.5, 0.7);
        this.smokeMaterial.setDiffuse(0.7, 0.7, 0.7, 0.7);
        this.smokeMaterial.setSpecular(0.2, 0.2, 0.2, 0.7);
        this.smokeMaterial.setShininess(5);
        
        // Load smoke texture
        this.smokeTexture = new CGFtexture(this.scene, 'textures/smoke.jpg');
        this.smokeMaterial.setTexture(this.smokeTexture);
        
        // Shader para fumo com alpha radial
        this.smokeShader = new CGFshader(this.scene.gl, 'shaders/smoke.vert', 'shaders/smoke.frag');
        this.smokeShader.setUniformsValues({ uSampler: 0 });
    }
    
    /**
     * Generate smoke particles with random properties
     */
    generateParticles() {
        this.particles = [];
        const numParticles = 120; // Mais partículas de fumo para maior densidade
        for (let i = 0; i < numParticles; i++) {
            // Random position within smoke area
            const offsetX = (Math.random() - 0.5) * this.size;
            const offsetZ = (Math.random() - 0.5) * this.size;
            
            // Random size for the particle
            const size = 0.3 + Math.random() * 0.7;
            
            // Random rise speed
            const riseSpeed = 0.5 + Math.random() * 1.5;
            
            // Random fade speed
            const fadeSpeed = 0.0005 + Math.random() * 0.001;
            
            // Random start delay
            const startDelay = Math.random() * 5000; // Up to 5 seconds delay
            
            // Create particle object
            const particle = {
                position: [
                    this.position[0] + offsetX,
                    this.position[1],
                    this.position[2] + offsetZ
                ],
                size: size,
                riseSpeed: riseSpeed,
                fadeSpeed: fadeSpeed,
                startDelay: startDelay,
                opacity: 1.0,
                active: false
            };
            
            this.particles.push(particle);
        }
    }
    
    /**
     * Start the smoke effect
     * @param {number} t - Current time in milliseconds
     */
    start(t) {
        this.startTime = t;
        this.isActive = true;
        console.log("Smoke effect started");
    }
    
    /**
     * Update smoke animation
     * @param {number} t - Current time in milliseconds
     */
    update(t) {
        
        // Initialize start time if needed
        if (this.startTime === 0) {
            this.startTime = t;
        }
        
        // Calculate elapsed time
        const elapsedTime = t - this.startTime;
        
        // Check if effect duration has expired
        if (elapsedTime > this.duration) {
            this.isActive = false;
        }
        
        // Calculate time delta
        if (this.lastTime === 0) {
            this.lastTime = t;
        }
        
        const deltaTime = t - this.lastTime;
        this.lastTime = t;
        
        // Update each particle
        for (const particle of this.particles) {
            // Check if particle should be active yet
            if (!particle.active && elapsedTime > particle.startDelay) {
                particle.active = true;
            }
            
            if (particle.active) {
                // Move particle upward
                particle.position[1] += particle.riseSpeed * (deltaTime / 100);
                
                // Fade out particle
                particle.opacity -= particle.fadeSpeed * deltaTime;
                
                // Deactivate completely faded particles
                if (particle.opacity <= 0) {
                    particle.active = false;
                    
                    // Reset particle for reuse if effect is still active
                    if (elapsedTime < this.duration - 3000) {
                        this.resetParticle(particle);
                    }
                }
            }
        }
        if (!this.isActive) return;
    }
    
    /**
     * Reset a particle to be reused
     * @param {Object} particle - Particle to reset
     */
    resetParticle(particle) {
        // Random position within smoke area
        const offsetX = (Math.random() - 0.5) * this.size;
        const offsetZ = (Math.random() - 0.5) * this.size;
        
        particle.position = [
            this.position[0] + offsetX,
            this.position[1],
            this.position[2] + offsetZ
        ];
        
        particle.opacity = 1.0;
        particle.active = true;
    }
    
    /**
     * Display the smoke
     */
    display() {
        if (!this.isActive) return;
        // Aplica o shader de fumo
        this.scene.setActiveShader(this.smokeShader);
        this.smokeTexture.bind(0);
        for (const particle of this.particles) {
            if (particle.active && particle.opacity > 0) {
                this.smokeShader.setUniformsValues({ uAlpha: particle.opacity });
                this.scene.pushMatrix();
                this.scene.translate(particle.position[0], particle.position[1], particle.position[2]);
                this.scene.scale(particle.size, particle.size, particle.size);
                this.smokePrimitive.display();
                this.scene.popMatrix();
            }
        }
        // Restaura shader padrão
        this.scene.setActiveShader(this.scene.defaultShader);
    }
}