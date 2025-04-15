import { CGFobject, CGFappearance } from '../lib/CGF.js';
import { MyQuad } from './MyQuad.js';

/**
 * MyWindow
 * @constructor
 * @param {CGFscene} scene - Reference to MyScene object
 * @param {CGFtexture} texture - Texture to apply to the window
 */
export class MyWindow extends CGFobject {
    constructor(scene, texture) {
        super(scene);
        this.quad = new MyQuad(scene);
        
        // Create window material with the provided texture
        this.material = new CGFappearance(scene);
        this.material.setAmbient(0.8, 0.8, 0.8, 1.0);
        this.material.setDiffuse(0.9, 0.9, 0.9, 1.0);
        this.material.setSpecular(0.3, 0.3, 0.3, 1.0);
        this.material.setShininess(10.0);
        this.material.setTexture(texture); // Using the provided texture
        this.material.setTextureWrap('REPEAT', 'REPEAT');
    }

    display() {
        // Apply the window material with texture
        this.material.apply();
        
        // Display the quad with the window texture
        this.quad.display();
    }
}