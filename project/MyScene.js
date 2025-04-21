import { CGFscene, CGFcamera, CGFaxis, CGFappearance, CGFtexture } from "../lib/CGF.js";
import { MyPlane } from "./MyPlane.js";
import { MySphere } from "./MySphere.js";
import { MyPanorama } from "./MyPanorama.js";
import { MyBuilding } from "./MyBuilding.js";
import { MyForest } from "./MyForest.js";
import { MyTree } from "./MyTree.js";

/**
 * MyScene
 * @constructor
 */
export class MyScene extends CGFscene {
  constructor() {
    super();
    this.earthRotationSpeed = 0.1; // Degrees per update
    this.earthRotation = 0;
  }
  init(application) {
    super.init(application);

    this.initCameras();
    this.initLights();

    //Background color
    this.gl.clearColor(0, 0, 0, 1.0);

    this.gl.clearDepth(100.0);
    this.gl.enable(this.gl.DEPTH_TEST);
    this.gl.enable(this.gl.CULL_FACE);
    this.gl.cullFace(this.gl.BACK);
    this.gl.depthFunc(this.gl.LEQUAL);

    this.enableTextures(true);

    this.setUpdatePeriod(50);

    //Initialize scene objects
    this.axis = new CGFaxis(this, 20, 1);
    this.plane = new MyPlane(this, 64);
    
    // Create the Earth sphere
    this.earthSphere = new MySphere(this, 32, 16);
    
    // Create textures
    this.windowTexture = new CGFtexture(this, 'textures/window.jpg');
    this.buildingTexture = new CGFtexture(this, 'textures/building.jpg');
    this.doorTexture = new CGFtexture(this, 'textures/door.jpg');
    this.earthTexture = new CGFtexture(this, 'textures/earth.jpg');
    
    // Create an appearance for the Earth
    this.earthAppearance = new CGFappearance(this);
    this.earthAppearance.setAmbient(0.3, 0.3, 0.3, 1);
    this.earthAppearance.setDiffuse(0.7, 0.7, 0.7, 1);
    this.earthAppearance.setSpecular(0.0, 0.0, 0.0, 1);
    this.earthAppearance.setShininess(10.0);
    this.earthAppearance.setTexture(this.earthTexture);
    this.earthAppearance.setTextureWrap('REPEAT', 'REPEAT');
    
    // Create a panorama texture
    this.panoramaTexture = new CGFtexture(this, "textures/panorama3.jpg");
    
    // Create the ground plane
    this.groundPlane = new MyPlane(this, 64, 0, 1, 0, 1); // 64 divisões para suavidade
    this.groundTexture = new CGFtexture(this, 'textures/ground.jpg'); // Textura para o plano
    this.groundAppearance = new CGFappearance(this);
    this.groundAppearance.setAmbient(0.3, 0.3, 0.3, 1.0);
    this.groundAppearance.setDiffuse(0.7, 0.7, 0.7, 1.0);
    this.groundAppearance.setSpecular(0.0, 0.0, 0.0, 1.0);
    this.groundAppearance.setShininess(10.0);
    this.groundAppearance.setTexture(this.groundTexture);
    this.groundAppearance.setTextureWrap('REPEAT', 'REPEAT');
    // Create building
    this.building = new MyBuilding(
      this,
      15,      // Total width
      3,       // Number of floors in lateral modules
      4,       // Windows per floor
      this.windowTexture,
      this.buildingTexture,
      this.doorTexture,
      [0.8, 0.8, 0.8] // Building color (light gray)
    );
    
    // Create the panorama
    this.panorama = new MyPanorama(this, this.panoramaTexture);
    
    // Create a sample tree
    this.leafTexture1 = new CGFtexture(this, 'textures/leaves3.jpg');
    this.leafTexture2 = new CGFtexture(this, 'textures/leaves3.jpg'); 
    this.leafTexture3 = new CGFtexture(this, 'textures/leaves3.jpg'); 
    this.leafTextures = [this.leafTexture1, this.leafTexture2, this.leafTexture3];
    this.sampleTree = new MyTree(this, 0.2, 5, [0.133, 0.545, 0.133], 0, 'x', this.leafTextures, this.trunkTexture);
    
    // Create a forest
    this.forest = new MyForest(this, 4, 5, 30, 30, this.leafTextures, this.trunkTexture);
  }
  initLights() {
    // Main light
    this.lights[0].setPosition(0, 20, 0, 1);
    this.lights[0].setDiffuse(1.0, 1.0, 1.0, 1.0);
    this.lights[0].setSpecular(1.0, 1.0, 1.0, 1.0);
    this.lights[0].setAmbient(0.5, 0.5, 0.5, 1.0);
    this.lights[0].enable();
    
    // Additional light to illuminate the front of the building
    this.lights[1].setPosition(0, 10, 50, 1);
    this.lights[1].setDiffuse(0.8, 0.8, 0.8, 1.0);
    this.lights[1].setSpecular(0.5, 0.5, 0.5, 1.0);
    this.lights[1].enable();
    
    // New light that illuminates from below
    this.lights[2].setPosition(0, -10, 0, 1);
    this.lights[2].setDiffuse(0.3, 0.3, 0.3, 1.0);
    this.lights[2].setSpecular(0.1, 0.1, 0.1, 1.0);
    this.lights[2].enable();
    
    this.lights[0].update();
    this.lights[1].update();
    this.lights[2].update();
  }
  initCameras() {
    this.camera = new CGFcamera(
      1.5,  // Field of view
      0.1,  // Near clipping plane
      1000, // Far clipping plane
      vec3.fromValues(0, 5, 50), // Camera position - looking at the building
      vec3.fromValues(0, 0, 0)   // Target position
    );
  }
  checkKeys() {
    var text = "Keys pressed: ";
    var keysPressed = false;
    const speed = 2;

    // Camera movement
    if (this.gui.isKeyPressed("KeyW")) {
      // Move forward
      this.camera.position[2] -= speed;
      this.camera.target[2] -= speed;
      keysPressed = true;
      text += " W ";
    }

    if (this.gui.isKeyPressed("KeyS")) {
      // Move backward
      this.camera.position[2] += speed;
      this.camera.target[2] += speed;
      keysPressed = true;
      text += " S ";
    }

    if (this.gui.isKeyPressed("KeyA")) {
      // Move left
      this.camera.position[0] -= speed;
      this.camera.target[0] -= speed;
      keysPressed = true;
      text += " A ";
    }

    if (this.gui.isKeyPressed("KeyD")) {
      // Move right
      this.camera.position[0] += speed;
      this.camera.target[0] += speed;
      keysPressed = true;
      text += " D ";
    }

    if (keysPressed)
      console.log(text);
  }

  update(t) {
    this.checkKeys();
    
    // Update Earth rotation
    this.earthRotation += this.earthRotationSpeed;
    if (this.earthRotation >= 360) {
        this.earthRotation = 0;
    }
  }

  setDefaultAppearance() {
    this.setAmbient(0.5, 0.5, 0.5, 1.0);
    this.setDiffuse(0.5, 0.5, 0.5, 1.0);
    this.setSpecular(0.5, 0.5, 0.5, 1.0);
    this.setShininess(10.0);
  }
  display() {
    // ---- BEGIN Background, camera and axis setup
    // Clear image and depth buffer everytime we update the scene
    this.gl.viewport(0, 0, this.gl.canvas.width, this.gl.canvas.height);
    this.gl.clear(this.gl.COLOR_BUFFER_BIT | this.gl.DEPTH_BUFFER_BIT);
    // Initialize Model-View matrix as identity (no transformation
    this.updateProjectionMatrix();
    this.loadIdentity();
    // Apply transformations corresponding to the camera position relative to the origin
    this.applyViewMatrix();

    // Draw axis
    this.axis.display();
    
    // Enable textures
    this.enableTextures(true);
    
    // Display the panorama
    this.panorama.display();
    
    // Exibir o plano no método display
    this.pushMatrix();
    this.translate(0, -0.1, 0); // Posicione o plano ligeiramente abaixo do edifício e da floresta
    this.rotate(-Math.PI / 2, 1, 0, 0); // Rotacione o plano para que fique no eixo XZ
    this.scale(100, 100, 1); // Escale o plano para cobrir uma área grande
    this.groundAppearance.apply(); // Aplique a textura do plano
    this.groundPlane.display();
    this.popMatrix();
        
    // Display the building
    this.pushMatrix();
    this.translate(0, 0, 20);
    this.scale(4, 4, 4);
    this.building.display();
    this.popMatrix();
    
    // Display the forest
    this.pushMatrix();
    this.translate(0, 0, -20); // Position the forest behind the camera
    this.forest.display();
    this.popMatrix();
  }

  regenerateForest() {
    // Recreate the forest with the same parameters, passing the array of leaf textures
    this.forest = new MyForest(
      this,
      4, 5,
      30, 30,
      this.leafTextures, // Pass the array here
      this.trunkTexture
    );
  }
}