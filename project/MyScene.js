import { CGFscene, CGFcamera, CGFaxis, CGFappearance, CGFtexture, CGFlight } from "../lib/CGF.js";
import { MyPlane } from "./MyPlane.js";
import { MySphere } from "./MySphere.js";
import { MyPanorama } from "./MyPanorama.js";
import { MyBuilding } from "./MyBuilding.js";
import { MyForest } from "./MyForest.js";
import { MyTree } from "./MyTree.js";
import { MyHeli } from "./MyHeli.js";
import { MyLake } from "./MyLake.js";
import { MyRocks } from "./MyRocks.js";
import { MyFire } from "./MyFire.js";
import { MyMountainRange } from './MyMountainRange.js';

/**
 * MyScene
 * @constructor
 */
export class MyScene extends CGFscene {
  constructor() {
    super();
    this.earthRotationSpeed = 0.1; // Degrees per update
    this.earthRotation = 0;
    this.lastUpdateTime = 0;
    this.showAxis = true;
    this.lastTime = 0;
    this.helipadBlinkState = null; // null, 'UP', or 'DOWN'
    this.helipadBlinkTimer = 0;
    this.helipadBlinkInterval = 2000; // ms - aumentado para 2 segundos para garantir transições completas
    this.helipadBlinkActive = false;
    this.helipadBlinkType = null; // 'UP' or 'DOWN'
    this.helipadBlinkElapsed = 0;
  }
  init(application) {
    super.init(application);

    this.initCameras();
    this.initLights();

    //Background color

    
    this.gl.clearDepth(100.0);
    this.gl.enable(this.gl.DEPTH_TEST);
    this.gl.enable(this.gl.CULL_FACE);
    this.gl.cullFace(this.gl.BACK);
    this.gl.depthFunc(this.gl.LEQUAL);
    this.gl.enable(this.gl.BLEND); 
    this.gl.blendFuncSeparate(this.gl.SRC_ALPHA, this.gl.ONE_MINUS_SRC_ALPHA, this.gl.ONE, this.gl.ONE);

    
    this.enableTextures(true);

    this.setUpdatePeriod(50);

    //Initialize scene objects
    this.axis = new CGFaxis(this, 20, 1);
    this.plane = new MyPlane(this, 64);
    
    // Create the Earth sphere
    this.earthSphere = new MySphere(this, 32, 16);

    this.lightMarker = new MySphere(this, 10, 10); 


    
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
    this.panoramaTexture = new CGFtexture(this, "textures/panorama.jpg");
    
    // Create the ground plane
    this.groundPlane = new MyPlane(this, 64, 0, 20, 0, 20); // Increase texture repetition (0,20,0,20)
    this.groundTexture = new CGFtexture(this, 'textures/ground.jpg');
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
    this.leafTexture1 = new CGFtexture(this, 'textures/leaves1.jpg');
    this.leafTexture2 = new CGFtexture(this, 'textures/leaves2.jpg'); 
    this.leafTexture3 = new CGFtexture(this, 'textures/leaves3.jpg'); 


    this.leafTextures = [this.leafTexture1, this.leafTexture2, this.leafTexture3];
    this.trunkTexture = new CGFtexture(this, 'textures/tree-trunk.jpg');
    this.sampleTree = new MyTree(this, 0.2, 5, [0.133, 0.545, 0.133], 0, 'x', this.leafTextures, this.trunkTexture);
    
    // Create a forest
    this.right_forest = new MyForest(this, 4, 5, 30, 40, this.leafTextures, this.trunkTexture);
    this.left_forest = new MyForest(this, 4, 5, 30, 40, this.leafTextures, this.trunkTexture);
    this.back_forest = new MyForest(this, 8, 20, 150, 60, this.leafTextures, this.trunkTexture);

    // Load helicopter bucket and rope textures
    this.bucketTexture = new CGFtexture(this, 'textures/bucket.jpg');
    this.ropeTexture = new CGFtexture(this, 'textures/rope.jpg');

    // Load water texture for the bucket
    this.waterTexture = new CGFtexture(this, 'textures/water.jpg');

    // Create the helicopter
    this.helicopter = new MyHeli(this, this.bucketTexture, this.ropeTexture, this.waterTexture);
    // Position it on the heliport of the building (adjust these values to match your building's heliport position)
    this.helicopter.position = [0, 16, 20]; // Increased Y value to place it on the heliport
    this.helicopter.altitude = 0.5; // Slight altitude to avoid clipping with the heliport

    // Create the lake
    this.lake = new MyLake(this, 45, 40, [0, 0.1, 60]);

    // Create rocks around the lake
    this.rocks = new MyRocks(this, 80, this.lake.position, this.lake.width, this.lake.length);

    // Create forest fire
    this.fire = new MyFire(this, [60, 0, 20], 20, 10);

    // Load rock texture for mountains
    this.rockTexture = new CGFtexture(this, 'textures/granite.jpg');

    // Create mountain range
    this.right_mountain = new MyMountainRange(this, 15, 100, 300, this.rockTexture);
    this.left_mountain = new MyMountainRange(this, 15, 100, 300, this.rockTexture);
    this.back_mountain = new MyMountainRange(this, 15, 300, 100, this.rockTexture);
  }
  initLights() {
    this.setGlobalAmbientLight(0.15, 0.15, 0.15, 1.0);
    // Main light
    this.lights[0].setPosition(-20, 60, 170, 1);
    this.lights[0].setDiffuse(1.0, 0.95, 0.8, 1.0);
    this.lights[0].setSpecular(0.8, 0.8, 0.8, 1.0);
    this.lights[0].enable();
    this.lights[0].setVisible(true);
    this.lights[0].update();
   
    //Fire light 
    this.lights[2].setPosition(55, 5, 20, 1);
    this.lights[2].setDiffuse(1.0, 0.6, 0.2, 1.0);
    this.lights[2].setSpecular(1.0, 0.5, 0.2, 1.0);
    this.lights[2].enable();
    this.lights[2].setVisible(true);
    this.lights[2].update();
       

  }

  initCameras() {
    this.camera = new CGFcamera(
      1.5,  // Field of view
      0.1,  // Near clipping plane
      2500, // Far clipping plane - increased to see the entire ground plane
      vec3.fromValues(0, 5, 50), // Camera position
      vec3.fromValues(0, 0, 0)   // Target position
    );
  }
  checkKeys() {
    var text = "Keys pressed: ";
    var keysPressed = false;
    const speed = 2;

    // Camera movement
    if (this.gui.isKeyPressed("ArrowUp")) {
      // Move forward
      this.camera.position[2] -= speed;
      this.camera.target[2] -= speed;
      keysPressed = true;
      text += " ↑ ";
    }

    if (this.gui.isKeyPressed("ArrowDown")) {
      // Move backward
      this.camera.position[2] += speed;
      this.camera.target[2] += speed;
      keysPressed = true;
      text += " ↓ ";
    }

    if (this.gui.isKeyPressed("ArrowLeft")) {
      // Move left
      this.camera.position[0] -= speed;
      this.camera.target[0] -= speed;
      keysPressed = true;
      text += " ← ";
    }

    if (this.gui.isKeyPressed("ArrowRight")) {
      // Move right
      this.camera.position[0] += speed;
      this.camera.target[0] += speed;
      keysPressed = true;
      text += " → ";
    }

    // Helicopter controls
    if (this.gui.isKeyPressed("KeyP")) {
      // Take off / Ascend
      this.helicopter.takeOff();
      keysPressed = true;
      text += " P ";
    }

    if (this.gui.isKeyPressed("KeyL")) {
      // Land / Descend to water
      this.helicopter.land();
      keysPressed = true;
      text += " L ";
    }

    if (this.gui.isKeyPressed("KeyW")) {
      // Move forward in the direction the camera is facing
      this.helicopter.moveForward(0.5 );
      keysPressed = true;
      text += " W ";
    }

    if (this.gui.isKeyPressed("KeyS")) {
      // Move backward in the direction the camera is facing
      this.helicopter.moveForward(-0.5);
      keysPressed = true;
      text += " S ";
    }

    if (this.gui.isKeyPressed("KeyD")) {
      // Rotate right
      this.helicopter.rotate(-0.05 * this.helicopter.speedFactor);
      keysPressed = true;
      text += " D ";
    }

    if (this.gui.isKeyPressed("KeyA")) {
      // Rotate left
      this.helicopter.rotate(0.05 * this.helicopter.speedFactor);
      keysPressed = true;
      text += " A ";
    }

    if (this.gui.isKeyPressed("KeyU")) {
      // Move up
      this.helicopter.moveUp(0.3);
      keysPressed = true;
      text += " U ";
    }

    if (this.gui.isKeyPressed("KeyO")) {
      // Drop water on fire
      this.helicopter.dropWater();
      keysPressed = true;
      text += " O ";
    }

    if (this.gui.isKeyPressed("KeyB")) {
      // Drop bucket
      this.helicopter.dropBucket();
      keysPressed = true;
      text += " B ";
    }

    if (this.gui.isKeyPressed("KeyN")) {
      // Pick up bucket
      this.helicopter.pickupBucket();
      keysPressed = true;
      text += " N ";
    }

    if (keysPressed)
      console.log(text);
  }

  startHelipadBlink(type) {
    // type: 'UP' or 'DOWN'
    if (type !== 'UP' && type !== 'DOWN') {
      console.warn(`Invalid helipad blink type: ${type}`);
      return;
    }
    
    this.helipadBlinkActive = true;
    this.helipadBlinkType = type;
    this.helipadBlinkElapsed = 0;
    this.helipadBlinkState = type; // Iniciar com a textura específica
    
    if (this.building && this.building.setHelipadTexture) {
      // Iniciar com a transição para a textura específica
      console.log(`Starting blink with ${type}`);
      this.building.setHelipadTexture(type);
    }
  }

  stopHelipadBlink() {
    if (!this.helipadBlinkActive) return;
    
    this.helipadBlinkActive = false;
    this.helipadBlinkType = null;
    this.helipadBlinkElapsed = 0;
    this.helipadBlinkState = null;
    
    if (this.building && this.building.setHelipadTexture) {
      console.log('Stopping blink, returning to H');
      this.building.setHelipadTexture('H');
    }
  }

  update(t) {
    this.checkKeys();
    
    // Update Earth rotation
    this.earthRotation += this.earthRotationSpeed;
    if (this.earthRotation >= 360) {
        this.earthRotation = 0;
    }

    // Update helicopter
    this.helicopter.update(t - this.lastUpdateTime);
    this.lastUpdateTime = t;

    // Update lake animation
    this.lake.update(t);

    // Update fire animation
    this.fire.update(t);
    // Apaga a luz do fogo se o fogo não estiver ativo ou diminui a intensidade conforme o fogo apaga
    if (this.lights[2]) {
      if (this.fire.isActive) {
        this.lights[2].enable();
        this.lights[2].setVisible(true);
        // Ajusta intensidade conforme extinção
        let intensity = (typeof this.fire.extinguishFactor === 'number') ? this.fire.extinguishFactor : 1.0;
        // Clamp para evitar valores fora do intervalo
        intensity = Math.max(0, Math.min(1, intensity));
        // Interpola cor e intensidade
        this.lights[2].setDiffuse(1.0 * intensity, 0.6 * intensity, 0.2 * intensity, 1.0);
        this.lights[2].setSpecular(1.0 * intensity, 0.5 * intensity, 0.2 * intensity, 1.0);
      } else {
        this.lights[2].disable();
        this.lights[2].setVisible(false);
      }
      this.lights[2].update();
    }
    
    // Helipad blinking logic with smooth transitions
    if (this.helipadBlinkActive && this.building && this.building.setHelipadTexture) {
      const deltaTime = t - this.lastTime;
      this.helipadBlinkElapsed += deltaTime;
      
      if (this.helipadBlinkElapsed >= this.helipadBlinkInterval) {
        this.helipadBlinkElapsed = 0;
        
        // Alterna entre a textura específica e a textura 'H'
        if (this.helipadBlinkState === this.helipadBlinkType) {
          this.helipadBlinkState = 'H';
          console.log(`Blinking to H`);
        } else {
          this.helipadBlinkState = this.helipadBlinkType;
          console.log(`Blinking to ${this.helipadBlinkType}`);
        }
        
        // Aplica a transição para a nova textura
        this.building.setHelipadTexture(this.helipadBlinkState);
      }
    }
    
    // Ativar luzes do heliporto só durante levantar e aterrar
    let heli = this.helicopter;
    let active = false;
    if (heli) {
      const nearHeliport = heli.distanceToHeliport && heli.distanceToHeliport() < 10;
      if (nearHeliport && (heli.isStartingUp || heli.isAscending || heli.isLanding || heli.isStopping)) {
        active = true;
      }
    }
    if (this.building && this.building.setHelipadLightsActive) {
      this.building.setHelipadLightsActive(active);
    }
    
    // Store the current time for animations
    this.lastTime = t;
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

    this.lights[0].update();
    this.lights[1].update();
    this.lights[2].update();

    // Draw axis
    if (this.displayAxis) {
      this.axis.display();
    }

    
    // Enable textures
    this.enableTextures(true);
    
    // Display the panorama
    this.panorama.display();
    
    // Exibir o plano no método display
      this.pushMatrix();
      this.translate(0, 0, 0);
      this.rotate(-Math.PI / 2, 1, 0, 0);
      this.scale(2000, 2000, 1); 
      this.groundAppearance.apply();
      this.groundPlane.display();
      this.popMatrix();
      
    // Display the building
    this.pushMatrix();
    this.translate(0, 0, 20);
    this.scale(4, 4, 4);
    this.building.display();
    this.popMatrix();
  
    // Display the right forest
    this.pushMatrix();
    this.translate(50, 0, 30); // Position the forest behind the camera
    this.right_forest.display();
    this.popMatrix();
    
    // Display the left forest
    this.pushMatrix();
    this.translate(-50, 0, 30); // Position the forest behind the camera
    this.left_forest.display();
    this.popMatrix();
    

    // Display the back forest
    this.pushMatrix();
    this.translate(0, 0, -23); // Position the forest behind the camera
    this.back_forest.display();
    this.popMatrix();
   
    // Display the lake
    this.pushMatrix();
    this.lake.display();
    this.popMatrix();

    // Display the rocks
    this.pushMatrix();
    this.rocks.display();
    this.popMatrix();
   

    // Display the helicopter
    this.pushMatrix();
    this.helicopter.display();
    this.popMatrix();
    // Display fire
    this.pushMatrix();
    this.fire.display();
    this.popMatrix();
    /*
    // Show light positions
    const lightPositions = [
      [20, 20, -60],   // Light 0
      [-20, 60, 170],   // Light 1
      [55, 5, 20]   // Light 2
      // Add more if you use more lights
    ];
  
    for (let i = 0; i < lightPositions.length; i++) {
      let pos = lightPositions[i];

      this.pushMatrix();
      this.translate(pos[0], pos[1], pos[2]);
      this.scale(0.5, 0.5, 0.5); // Small sphere
      this.lightMarker.display();
      this.popMatrix();
    }
    */
    // Display the right mountain range
    this.pushMatrix();
    this.translate(50, 0, 30); // Position the mountain range behind the camera 
    this.right_mountain.display();
    this.popMatrix();
    // Display the left mountain range
    this.pushMatrix();
    this.translate(-50, 0, 30); // Position the mountain range behind the camera
    this.left_mountain.display();
    this.popMatrix();
    // Display the back mountain range
    this.pushMatrix();
    this.translate(0, 0, -23); // Position the mountain range behind the camera
    this.back_mountain.display();
    this.popMatrix();
    
  }


  regenerateForest() {
    // Recreate the forest with the same parameters, passing the array of leaf textures
    this.forest = new MyForest(
      this,
      4, 5,
      30, 30,
      this.leafTextures,
      this.trunkTexture
    );
  }

  /**
   * Check if there's a fire under the helicopter
   * @param {Array} position - Helicopter position [x, y, z]
   * @returns {boolean} True if there's a fire under the helicopter
   */
  isFireUnderHelicopter(position) {
    // Adjust the helicopter position to account for the fire's position in the scene
    const adjustedPosition = [
        position[0], 
        position[1], 
        position[2]
    ];
    
    console.log("Checking if helicopter is over fire");
    console.log("Helicopter position:", position);
    console.log("Fire position:", this.fire.position);
    
    return this.fire.isPointOverFire(adjustedPosition);
  }

  /**
   * Extinguish the fire
   */
  extinguishFire() {
    this.fire.extinguish();
  }
}