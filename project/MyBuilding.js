import { CGFobject, CGFappearance } from '../lib/CGF.js';
import { MyQuad } from './MyQuad.js';

/**
 * MyBuilding
 * @constructor
 * @param {CGFscene} scene - Reference to MyScene object
 * @param {number} width - Total width of the building
 * @param {number} floors - Number of floors in the lateral modules
 * @param {number} windowsPerFloor - Number of windows per floor
 * @param {CGFtexture} windowTexture - Texture for the windows
 * @param {CGFtexture} buildingTexture - Texture for the building
 * @param {CGFtexture} doorTexture - Texture for the door
 * @param {Array} color - RGB color of the building
 */
export class MyBuilding extends CGFobject {
    constructor(scene, width, floors, windowsPerFloor, windowTexture, buildingTexture, doorTexture, color) {
        super(scene);
        this.width = width;
        this.floors = floors;
        this.windowsPerFloor = windowsPerFloor;
        this.windowTexture = windowTexture;
        this.buildingTexture = buildingTexture;
        this.doorTexture = doorTexture;
        this.color = color;

        // Create materials
        this.buildingMaterial = new CGFappearance(scene);
        this.buildingMaterial.setAmbient(color[0], color[1], color[2], 1.0);
        this.buildingMaterial.setDiffuse(color[0], color[1], color[2], 1.0);
        this.buildingMaterial.setSpecular(0.1, 0.1, 0.1, 1.0);
        this.buildingMaterial.setShininess(10.0);
        this.buildingMaterial.setTexture(buildingTexture);
        this.buildingMaterial.setTextureWrap('REPEAT', 'REPEAT');

        this.doorMaterial = new CGFappearance(scene);
        this.doorMaterial.setTexture(doorTexture);
        this.doorMaterial.setTextureWrap('REPEAT', 'REPEAT');

        this.windowMaterial = new CGFappearance(scene);
        this.windowMaterial.setTexture(windowTexture);
        this.windowMaterial.setTextureWrap('REPEAT', 'REPEAT');

        // Create components
        this.quad = new MyQuad(scene);
    }

    display() {
        const centralWidth = this.width * 0.5;
        const lateralWidth = centralWidth * 0.75;
        const lateralDepth = centralWidth * 0.75;

        // Display central module
        this.scene.pushMatrix();
        this.scene.scale(centralWidth, this.floors, centralWidth);
        this.buildingMaterial.apply();
        this.quad.display();
        this.scene.popMatrix();

        // Display left lateral module
        this.scene.pushMatrix();
        this.scene.translate(-this.width * 0.5, 0, 0);
        this.scene.scale(lateralWidth, this.floors, lateralDepth);
        this.buildingMaterial.apply();
        this.quad.display();
        this.scene.popMatrix();

        // Display right lateral module
        this.scene.pushMatrix();
        this.scene.translate(this.width * 0.5, 0, 0);
        this.scene.scale(lateralWidth, this.floors, lateralDepth);
        this.buildingMaterial.apply();
        this.quad.display();
        this.scene.popMatrix();

        // Display windows
        for (let floor = 0; floor < this.floors; floor++) {
            for (let i = 0; i < this.windowsPerFloor; i++) {
                const xOffset = (i - this.windowsPerFloor / 2) * 1.5;
                const yOffset = floor + 0.5;

                // Front windows
                this.scene.pushMatrix();
                this.scene.translate(xOffset, yOffset, centralWidth / 2 + 0.01);
                this.scene.scale(1, 1, 1);
                this.windowMaterial.apply();
                this.quad.display();
                this.scene.popMatrix();
            }
        }

        // Display door on the central module
        this.scene.pushMatrix();
        this.scene.translate(0, 0.5, centralWidth / 2 + 0.01);
        this.scene.scale(1.5, 2, 1);
        this.doorMaterial.apply();
        this.quad.display();
        this.scene.popMatrix();
    }
}