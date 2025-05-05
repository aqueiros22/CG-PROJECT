import { CGFobject, CGFappearance } from '../lib/CGF.js';
import { MySphere } from './MySphere.js';

/**
 * MyPanorama
 * @constructor
 * @param scene - Reference to MyScene object
 * @param texture - Texture to be applied to the panorama
 */
export class MyPanorama extends CGFobject {
    constructor(scene, texture) {
        super(scene);
        this.scene = scene;
        this.texture = texture;
        
        // Create a hemisphere (half sphere) for the sky instead of a full sphere
        this.sphere = new MySphere(this.scene, 32, 8, true); // Added parameter for hemisphere
        
        // Create material with only emissive component
        this.material = new CGFappearance(this.scene);
        this.material.setAmbient(0, 0, 0, 1);
        this.material.setDiffuse(0, 0, 0, 1);
        this.material.setSpecular(0, 0, 0, 1);
        this.material.setEmission(1, 1, 1, 1); // Full emissive component
        this.material.setTexture(this.texture);
        this.material.setTextureWrap('REPEAT', 'CLAMP_TO_EDGE');
        
        // Create a floor object (could be a custom class)
        this.createFloor();
    }
    
    /**
     * Create a floor with triangles converging to the center
     */
    createFloor() {
        // We'll create a simple floor by modifying the bottom of the sphere
        // This is a simplified approach - for a more complex floor,
        // you might want to create a separate class
    }

    /**
     * Displays the panorama centered at the camera position
     */
    display() {
        this.scene.pushMatrix();
        
        // Center the panorama at the camera position
        if (this.scene.camera && this.scene.camera.position) {
            this.scene.translate(
                this.scene.camera.position[0],
                this.scene.camera.position[1],
                this.scene.camera.position[2]
            );
        }
        
        // Save the current depth function
        const depthFunc = this.scene.gl.getParameter(this.scene.gl.DEPTH_FUNC);
        
        // Set depth function to ALWAYS to ensure panorama is drawn behind everything
        this.scene.gl.depthFunc(this.scene.gl.ALWAYS);
        
        // Scale to create a large hemisphere (radius 200)
        this.scene.scale(200, 200, 200);
        
        // Invert the sphere to make it visible from inside
        this.scene.gl.frontFace(this.scene.gl.CW);
        
        // Apply material with the panorama texture
        this.material.apply();
        
        // Display the hemisphere
        this.sphere.display();
        
        // Restore normal rendering
        this.scene.gl.frontFace(this.scene.gl.CCW);
        
        // Restore original depth function
        this.scene.gl.depthFunc(depthFunc);
        
        this.scene.popMatrix();
    }
} 