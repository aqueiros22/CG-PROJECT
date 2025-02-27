import { CGFobject } from '../lib/CGF.js';
import { MyDiamond } from "./MyDiamond.js";
import { MyParallelogram } from "./MyParallelogram.js";
import { MyTriangle } from "./MyTriangle.js";
import { MyTriangleBig } from "./MyTriangleBig.js";
import { MyTriangleSmall } from "./MyTriangleSmall.js";
/**
 * MyTriangle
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
    }


    display() {

        this.scene.pushMatrix();
        //passar para um plano paralelo ao x0z
        this.scene.rotate(Math.PI / 2, -1, 0, 0);
        this.scene.translate(0.5, -0.5, 0);

        //Blue X Triangle
        this.scene.pushMatrix()
        this.scene.translate(0, 0, 0)
        this.scene.rotate(270 * Math.PI / 180, 0, 0, 1)
        this.scene.setDiffuse(0, 0, 1, 0)
        this.triangleBig.display()
        this.scene.popMatrix()

        //Orange X Triangle
        this.scene.pushMatrix()
        this.scene.translate(0, 0, 0)
        this.scene.rotate(90 * Math.PI / 180, 0, 0, 1)
        this.scene.setDiffuse(1, 0.7, 0.1, 0)
        this.triangleBig.display()
        this.scene.popMatrix()

        //Red S Triangle
        this.scene.pushMatrix()
        this.scene.translate(1, 2, 0)
        this.scene.rotate(90 * Math.PI / 180, 0, 0, 1)
        this.scene.setDiffuse(1, 0, 0, 0)
        this.triangleSmall.display()
        this.scene.popMatrix()

        //Pink M Triangle
        this.scene.pushMatrix()
        this.scene.translate(0, 2, 0)
        this.scene.rotate(270 * Math.PI / 180, 0, 0, 1)
        this.scene.setDiffuse(1, 105 / 255, 180 / 255, 0)
        this.triangle.display()
        this.scene.popMatrix()

        //Purple S Triangle
        this.scene.pushMatrix()
        this.scene.translate(-1, -2, 0)
        this.scene.rotate(0, 0, 0, 0)
        this.scene.setDiffuse(0.6, 0.2, 1, 0)
        this.triangleSmall.display()
        this.scene.popMatrix()

        //Green Diamond
        this.scene.pushMatrix()
        let transformMatrix = mat4.create();
        mat4.translate(transformMatrix, transformMatrix, [1, -2, 0]);
        this.scene.multMatrix(transformMatrix);
        this.scene.setDiffuse(0.2, 0.8, 0.2, 0)
        this.diamond.display()
        this.scene.popMatrix()

        //Yellow Parallelogram
        this.scene.pushMatrix()
        this.scene.translate(1, -3, 0)
        this.scene.rotate(180 * Math.PI / 180, 0, 1, 0)
        this.scene.setDiffuse(1, 1, 0, 0)
        this.parallelogram.display()
        this.scene.popMatrix()

        this.scene.popMatrix();

    }


}
