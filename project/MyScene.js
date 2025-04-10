import { CGFscene, CGFcamera, CGFaxis, CGFappearance, CGFtexture } from "../lib/CGF.js";
import { MyPlane } from "./MyPlane.js";
import { MySphere } from "./MySphere.js";
import { MyPanorama } from "./MyPanorama.js";
import { MyBuilding } from "./MyBuilding.js";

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
    this.gl.depthFunc(this.gl.LEQUAL);

    this.enableTextures(true);

    this.setUpdatePeriod(50);

    //Initialize scene objects
    this.axis = new CGFaxis(this, 20, 1);
    this.plane = new MyPlane(this, 64);
    
    // Create the Earth sphere
    this.earthSphere = new MySphere(this, 32, 16);
    
    // Create a texture for the Earth
    this.earthTexture = new CGFtexture(this, "textures/earth.jpg");
    this.windowTexture = new CGFtexture(this, 'textures/window.jpg');
    this.buildingTexture = new CGFtexture(this, 'textures/building.jpg');
    this.doorTexture = new CGFtexture(this, 'textures/door.jpg');
    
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
     // Create building
     this.building = new MyBuilding(
      this,
      10, // Total width
      5,  // Number of floors
      4,  // Windows per floor
      this.windowTexture,
      this.buildingTexture,
      this.doorTexture,
      [0.7, 0.7, 0.7] // Building color
  );
    
    // Create the panorama
    this.panorama = new MyPanorama(this, this.panoramaTexture);
  }
  initLights() {
    this.lights[0].setPosition(200, 200, 200, 1);
    this.lights[0].setDiffuse(1.0, 1.0, 1.0, 1.0);
    this.lights[0].enable();
    this.lights[0].update();
  }
  initCameras() {
    this.camera = new CGFcamera(
      1.5,
      0.1,
      1000,
      vec3.fromValues(200, 200, 200),
      vec3.fromValues(0, 0, 0)
    );
  }
  checkKeys() {
    var text = "Keys pressed: ";
    var keysPressed = false;

    if (this.gui.isKeyPressed("KeyW")) {
      text += " W ";
      keysPressed = true;
    }

    if (this.gui.isKeyPressed("KeyS")) {
      text += " S ";
      keysPressed = true;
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
    
    // Display the panorama (should be first to be in the background)
    this.panorama.display();

    this.setDefaultAppearance();
    
    // Display the Earth sphere
    this.pushMatrix();
    
    // Position and scale the Earth
    this.translate(0, 0, 0);
    this.scale(50, 50, 50);
    
    // Apply rotation around Y axis
    this.rotate(this.earthRotation * Math.PI / 180, 0, 1, 0);
    
    // Apply the Earth texture
    this.earthAppearance.apply();
    
    // Display the sphere
    this.earthSphere.display();
    
    this.popMatrix();
    // Display the building
    this.pushMatrix();
    this.translate(0, 0, 10); // Position the building
    this.building.display();
    this.popMatrix();

  }
}
