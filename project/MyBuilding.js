import { CGFobject, CGFappearance } from '../lib/CGF.js';
import { MyWindow } from './MyWindow.js';
import { MyUnitCube } from './MyUnitCube.js';

/**
 * MyBuilding
 * @constructor
 * @param {CGFscene} scene - Reference to MyScene object
 * @param {number} width - Total width of the building
 * @param {number} floors - Number of floors in the lateral modules
 * @param {number} windowsPerFloor - Number of windows per floor
 * @param {CGFtexture} windowTexture - Texture for the windows
 * @param {Array} color - RGB color of the building
 */
export class MyBuilding extends CGFobject {
    constructor(scene, width, floors, windowsPerFloor, windowTexture, color) {
        super(scene);
        this.width = width;
        this.floors = floors;
        this.windowsPerFloor = windowsPerFloor;
        this.windowTexture = windowTexture;
        this.color = color;

        // Create materials
        this.buildingMaterial = new CGFappearance(scene);
        this.buildingMaterial.setAmbient(color[0], color[1], color[2], 1.0);
        this.buildingMaterial.setDiffuse(color[0], color[1], color[2], 1.0);
        this.buildingMaterial.setSpecular(0.1, 0.1, 0.1, 1.0);
        this.buildingMaterial.setShininess(10.0);

        // Create components
        this.centralModule = new MyUnitCube(scene);
        this.lateralModule = new MyUnitCube(scene);
        this.window = new MyWindow(scene, windowTexture);
    }

    display() {
        const centralWidth = this.width * 0.5;
        const lateralWidth = centralWidth * 0.75;
        const lateralDepth = centralWidth * 0.75;

        // Display central module
        this.scene.pushMatrix();
        this.scene.scale(centralWidth, this.floors, centralWidth);
        this.buildingMaterial.apply();
        this.centralModule.display();
        this.scene.popMatrix();

        // Display left lateral module
        this.scene.pushMatrix();
        this.scene.translate(-this.width * 0.5, 0, 0);
        this.scene.scale(lateralWidth, this.floors, lateralDepth);
        this.buildingMaterial.apply();
        this.lateralModule.display();
        this.scene.popMatrix();

        // Display right lateral module
        this.scene.pushMatrix();
        this.scene.translate(this.width * 0.5, 0, 0);
        this.scene.scale(lateralWidth, this.floors, lateralDepth);
        this.buildingMaterial.apply();
        this.lateralModule.display();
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
                this.window.display();
                this.scene.popMatrix();

                // Back windows
                this.scene.pushMatrix();
                this.scene.translate(xOffset, yOffset, -centralWidth / 2 - 0.01);
                this.scene.rotate(Math.PI, 0, 1, 0);
                this.scene.scale(1, 1, 1);
                this.window.display();
                this.scene.popMatrix();
            }
        }
    }
}