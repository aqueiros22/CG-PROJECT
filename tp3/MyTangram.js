import { CGFobject } from '../lib/CGF.js';
import { CGFappearance } from '../lib/CGF.js';
import { MyDiamond } from "./MyDiamond.js";
import { MyParallelogram } from "./MyParallelogram.js";
import { MyTriangle } from "./MyTriangle.js";
import { MyTriangleBig } from "./MyTriangleBig.js";
import { MyTriangleSmall } from "./MyTriangleSmall.js";
/**
 * MyTangram
 * @constructor
 * @param scene - Reference to MyScene object
 */
export class MyTangram extends CGFobject {
    constructor(scene) {
        super(scene);
        this.diamond = new MyDiamond(this.scene);
        this.triangle = new MyTriangle(this.scene);
        this.triangleBig = new MyTriangleBig(this.scene);
        this.triangleSmall = new MyTriangleSmall(this.scene);
        this.parallelogram = new MyParallelogram(this.scene);
        
        // Initialize materials
        this.initMaterials();
    }

    initMaterials() {
        // Blue material for big triangle
        this.blueMaterial = new CGFappearance(this.scene);
        this.blueMaterial.setAmbient(0.0, 0.0, 0.3, 1.0);
        this.blueMaterial.setDiffuse(0.0, 0.0, 0.8, 1.0);
        this.blueMaterial.setSpecular(1.0, 1.0, 1.0, 1.0);
        this.blueMaterial.setShininess(120);

        // Orange material for big triangle
        this.orangeMaterial = new CGFappearance(this.scene);
        this.orangeMaterial.setAmbient(0.3, 0.2, 0.0, 1.0);
        this.orangeMaterial.setDiffuse(1.0, 0.7, 0.1, 1.0);
        this.orangeMaterial.setSpecular(1.0, 1.0, 1.0, 1.0);
        this.orangeMaterial.setShininess(120);

        // Red material for small triangle
        this.redMaterial = new CGFappearance(this.scene);
        this.redMaterial.setAmbient(0.3, 0.0, 0.0, 1.0);
        this.redMaterial.setDiffuse(1.0, 0.0, 0.0, 1.0);
        this.redMaterial.setSpecular(1.0, 1.0, 1.0, 1.0);
        this.redMaterial.setShininess(120);

        // Pink material for medium triangle
        this.pinkMaterial = new CGFappearance(this.scene);
        this.pinkMaterial.setAmbient(0.3, 0.1, 0.2, 1.0);
        this.pinkMaterial.setDiffuse(1.0, 105/255, 180/255, 1.0);
        this.pinkMaterial.setSpecular(1.0, 1.0, 1.0, 1.0);
        this.pinkMaterial.setShininess(120);

        // Purple material for small triangle
        this.purpleMaterial = new CGFappearance(this.scene);
        this.purpleMaterial.setAmbient(0.2, 0.0, 0.3, 1.0);
        this.purpleMaterial.setDiffuse(0.6, 0.2, 1.0, 1.0);
        this.purpleMaterial.setSpecular(1.0, 1.0, 1.0, 1.0);
        this.purpleMaterial.setShininess(120);

        // Green material for diamond
        this.greenMaterial = new CGFappearance(this.scene);
        this.greenMaterial.setAmbient(0.0, 0.3, 0.0, 1.0);
        this.greenMaterial.setDiffuse(0.2, 0.8, 0.2, 1.0);
        this.greenMaterial.setSpecular(1.0, 1.0, 1.0, 1.0);
        this.greenMaterial.setShininess(120);

        // Yellow material for parallelogram
        this.yellowMaterial = new CGFappearance(this.scene);
        this.yellowMaterial.setAmbient(0.3, 0.3, 0.0, 1.0);
        this.yellowMaterial.setDiffuse(1.0, 1.0, 0.0, 1.0);
        this.yellowMaterial.setSpecular(1.0, 1.0, 1.0, 1.0);
        this.yellowMaterial.setShininess(120);
    }

    display() {
        this.scene.pushMatrix();
        this.scene.translate(3, 0.1, 3);
        this.scene.rotate(-90 * Math.PI / 180, 1, 0, 0);

        //Blue X Triangle
        this.scene.pushMatrix()
        this.scene.translate(0, 0, 0)
        this.scene.rotate(270 * Math.PI / 180, 0, 0, 1)
        this.blueMaterial.apply();
        this.triangleBig.display()
        this.scene.popMatrix()

        //Orange X Triangle
        this.scene.pushMatrix()
        this.scene.translate(0, 0, 0)
        this.scene.rotate(90 * Math.PI / 180, 0, 0, 1)
        this.orangeMaterial.apply();
        this.triangleBig.display()
        this.scene.popMatrix()

        //Red S Triangle
        this.scene.pushMatrix()
        this.scene.translate(1, 2, 0)
        this.scene.rotate(90 * Math.PI / 180, 0, 0, 1)
        this.redMaterial.apply();
        this.triangleSmall.display()
        this.scene.popMatrix()

        //Pink M Triangle
        this.scene.pushMatrix()
        this.scene.translate(0, 2, 0)
        this.scene.rotate(270 * Math.PI / 180, 0, 0, 1)
        this.pinkMaterial.apply();
        this.triangle.display()
        this.scene.popMatrix()

        //Purple S Triangle
        this.scene.pushMatrix()
        this.scene.translate(-1, -2, 0)
        this.scene.rotate(0, 0, 0, 0)
        this.purpleMaterial.apply();
        this.triangleSmall.display()
        this.scene.popMatrix()

        //Green Diamond - now using Custom material from interface
        this.scene.pushMatrix()
        let transformMatrix = mat4.create();
        mat4.translate(transformMatrix, transformMatrix, [1, -2, 0]);
        this.scene.multMatrix(transformMatrix);
        this.scene.customMaterial.apply();  // Apply the custom material from the scene
        this.diamond.display()
        this.scene.popMatrix()

        //Yellow Parallelogram
        this.scene.pushMatrix()
        this.scene.translate(1, -3, 0)
        this.scene.rotate(180 * Math.PI / 180, 0, 1, 0)
        this.yellowMaterial.apply();
        this.parallelogram.display()
        this.scene.popMatrix()
        
        this.scene.popMatrix();
    }
}
