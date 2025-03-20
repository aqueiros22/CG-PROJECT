import {CGFobject} from '../lib/CGF.js';
import { MyQuad } from './MyQuad.js';
import { CGFappearance } from '../lib/CGF.js';

/**
 * MyUnitCubeQuad
 * @constructor
 * @param scene - Reference to MyScene object
 * @param topTexture - Texture for the top face (+Y)
 * @param frontTexture - Texture for the front face (+Z)
 * @param rightTexture - Texture for the right face (+X)
 * @param backTexture - Texture for the back face (-Z)
 * @param leftTexture - Texture for the left face (-X)
 * @param bottomTexture - Texture for the bottom face (-Y)
 */
export class MyUnitCubeQuad extends CGFobject {
    constructor(scene, topTexture, frontTexture, rightTexture, backTexture, leftTexture, bottomTexture) {
        super(scene);
        this.quad = new MyQuad(scene);
        
        // Store textures
        this.topTexture = topTexture;
        this.frontTexture = frontTexture;
        this.rightTexture = rightTexture;
        this.backTexture = backTexture;
        this.leftTexture = leftTexture;
        this.bottomTexture = bottomTexture;
        
        // Create materials for each face
        this.initMaterials();
    }
    
    initMaterials() {
        // Create a material for each face
        this.topMaterial = new CGFappearance(this.scene);
        this.frontMaterial = new CGFappearance(this.scene);
        this.rightMaterial = new CGFappearance(this.scene);
        this.backMaterial = new CGFappearance(this.scene);
        this.leftMaterial = new CGFappearance(this.scene);
        this.bottomMaterial = new CGFappearance(this.scene);
        
        // Configure common material properties
        const materials = [
            this.topMaterial, this.frontMaterial, this.rightMaterial,
            this.backMaterial, this.leftMaterial, this.bottomMaterial
        ];
        
        for (const material of materials) {
            material.setAmbient(0.7, 0.7, 0.7, 1.0);
            material.setDiffuse(0.9, 0.9, 0.9, 1.0);
            material.setSpecular(0.2, 0.2, 0.2, 1.0);
            material.setShininess(10.0);
        }
        
        // Assign textures if provided
        if (this.topTexture) this.topMaterial.setTexture(this.topTexture);
        if (this.frontTexture) this.frontMaterial.setTexture(this.frontTexture);
        if (this.rightTexture) this.rightMaterial.setTexture(this.rightTexture);
        if (this.backTexture) this.backMaterial.setTexture(this.backTexture);
        if (this.leftTexture) this.leftMaterial.setTexture(this.leftTexture);
        if (this.bottomTexture) this.bottomMaterial.setTexture(this.bottomTexture);
    }
    
    applyTextureWithFiltering(material) {
        material.apply();
        
        // Apply the current filtering mode from the scene
        if (this.scene.nearestFiltering) {
            this.scene.gl.texParameteri(this.scene.gl.TEXTURE_2D, this.scene.gl.TEXTURE_MAG_FILTER, this.scene.gl.NEAREST);
        } else {
            this.scene.gl.texParameteri(this.scene.gl.TEXTURE_2D, this.scene.gl.TEXTURE_MAG_FILTER, this.scene.gl.LINEAR);
        }
    }
    
    display() {
        this.scene.pushMatrix();
        
        // Front face (+Z)
        this.scene.pushMatrix();
        this.scene.translate(0, 0, 0.5);
        if (this.frontTexture) this.applyTextureWithFiltering(this.frontMaterial);
        this.quad.display();
        this.scene.popMatrix();

        // Back face (-Z)
        this.scene.pushMatrix();
        this.scene.translate(0, 0, -0.5);
        this.scene.rotate(Math.PI, 0, 1, 0);
        if (this.backTexture) this.applyTextureWithFiltering(this.backMaterial);
        this.quad.display();
        this.scene.popMatrix();

        // Left face (-X)
        this.scene.pushMatrix();
        this.scene.translate(-0.5, 0, 0);
        this.scene.rotate(-Math.PI / 2, 0, 1, 0);
        if (this.leftTexture) this.applyTextureWithFiltering(this.leftMaterial);
        this.quad.display();
        this.scene.popMatrix();

        // Right face (+X)
        this.scene.pushMatrix();
        this.scene.translate(0.5, 0, 0);
        this.scene.rotate(Math.PI / 2, 0, 1, 0);
        if (this.rightTexture) this.applyTextureWithFiltering(this.rightMaterial);
        this.quad.display();
        this.scene.popMatrix();

        // Top face (+Y)
        this.scene.pushMatrix();
        this.scene.translate(0, 0.5, 0);
        this.scene.rotate(-Math.PI / 2, 1, 0, 0);
        if (this.topTexture) this.applyTextureWithFiltering(this.topMaterial);
        this.quad.display();
        this.scene.popMatrix();

        // Bottom face (-Y)
        this.scene.pushMatrix();
        this.scene.translate(0, -0.5, 0);
        this.scene.rotate(Math.PI / 2, 1, 0, 0);
        if (this.bottomTexture) this.applyTextureWithFiltering(this.bottomMaterial);
        this.quad.display();
        this.scene.popMatrix();

        this.scene.popMatrix();
    }
}

