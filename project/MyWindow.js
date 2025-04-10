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
        this.material = new CGFappearance(scene);
        this.material.setAmbient(0.5, 0.5, 0.5, 1.0);
        this.material.setDiffuse(0.7, 0.7, 0.7, 1.0);
        this.material.setSpecular(0.2, 0.2, 0.2, 1.0);
        this.material.setShininess(10.0);
        this.material.setTexture(texture);
        this.material.setTextureWrap('REPEAT', 'REPEAT');
    }

    display() {
        this.material.apply();
        this.quad.display();
    }
}