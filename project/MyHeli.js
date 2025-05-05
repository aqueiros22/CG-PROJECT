/*
I/K: Move forward/backward
J/L: Rotate left/right
U/O: Move up/down
T: Take off
G: Land
B: Drop bucket
N: Pick up bucket
*/

import { CGFobject, CGFappearance, CGFtexture } from '../lib/CGF.js';
import { MySphere } from './MySphere.js';
import { MyCylinder } from './MyCylinder.js';

/**
 * MyHeli - A helicopter model with animated parts
 * @constructor
 * @param {CGFscene} scene - Reference to MyScene object
 */
export class MyHeli extends CGFobject {
    constructor(scene) {
        super(scene);
        
        // Helicopter dimensions
        this.bodyLength = 7;
        this.bodyWidth = 2;
        this.bodyHeight = 2;
        this.tailLength = 5;
        this.rotorRadius = 4;
        this.tailRotorRadius = 1;
        
        // Animation properties
        this.mainRotorAngle = 0;
        this.tailRotorAngle = 0;
        this.rotationSpeed = 5; // degrees per update
        
        // Position and orientation
        this.position = [0, 0, 0];
        this.orientation = 0; // in radians
        this.altitude = 0;
        
        // Movement flags
        this.isFlying = false;
        this.hasBucket = true;
        
        // Create primitives
        this.initPrimitives();
        
        // Create materials and textures
        this.initMaterials();
    }
    
    initPrimitives() {
        // Create basic shapes for helicopter parts
        this.sphere = new MySphere(this.scene, 16, 8);
        this.cylinder = new MyCylinder(this.scene, 16, 1);
        this.disk = new MyCylinder(this.scene, 16, 1, false);
    }
    
    initMaterials() {
        // Body material (red)
        this.bodyMaterial = new CGFappearance(this.scene);
        this.bodyMaterial.setAmbient(0.3, 0.1, 0.1, 1.0);
        this.bodyMaterial.setDiffuse(0.8, 0.2, 0.2, 1.0);
        this.bodyMaterial.setSpecular(0.5, 0.5, 0.5, 1.0);
        this.bodyMaterial.setShininess(50.0);
        
        // Glass material (blue tinted)
        this.glassMaterial = new CGFappearance(this.scene);
        this.glassMaterial.setAmbient(0.1, 0.1, 0.3, 0.7);
        this.glassMaterial.setDiffuse(0.2, 0.2, 0.8, 0.7);
        this.glassMaterial.setSpecular(0.9, 0.9, 1.0, 1.0);
        this.glassMaterial.setShininess(100.0);
        
        // Rotor material (dark gray)
        this.rotorMaterial = new CGFappearance(this.scene);
        this.rotorMaterial.setAmbient(0.2, 0.2, 0.2, 1.0);
        this.rotorMaterial.setDiffuse(0.3, 0.3, 0.3, 1.0);
        this.rotorMaterial.setSpecular(0.4, 0.4, 0.4, 1.0);
        this.rotorMaterial.setShininess(10.0);
        
        // Landing gear material (dark gray)
        this.gearMaterial = new CGFappearance(this.scene);
        this.gearMaterial.setAmbient(0.1, 0.1, 0.1, 1.0);
        this.gearMaterial.setDiffuse(0.2, 0.2, 0.2, 1.0);
        this.gearMaterial.setSpecular(0.3, 0.3, 0.3, 1.0);
        this.gearMaterial.setShininess(5.0);
        
        // Bucket material (blue)
        this.bucketMaterial = new CGFappearance(this.scene);
        this.bucketMaterial.setAmbient(0.0, 0.1, 0.2, 1.0);
        this.bucketMaterial.setDiffuse(0.0, 0.3, 0.6, 1.0);
        this.bucketMaterial.setSpecular(0.1, 0.1, 0.1, 1.0);
        this.bucketMaterial.setShininess(5.0);
        
        // Load textures
        this.bodyTexture = new CGFtexture(this.scene, 'textures/helicopter_body.jpg');
        this.glassTexture = new CGFtexture(this.scene, 'textures/helicopter_glass.jpg');
        
        // Apply textures
        this.bodyMaterial.setTexture(this.bodyTexture);
        this.glassMaterial.setTexture(this.glassTexture);
    }
    
    update(deltaTime) {
        // Update rotor animations
        this.mainRotorAngle += this.rotationSpeed * (deltaTime / 50);
        this.tailRotorAngle += this.rotationSpeed * 2 * (deltaTime / 50);
        
        // Keep angles in the range [0, 360]
        this.mainRotorAngle %= 360;
        this.tailRotorAngle %= 360;
    }
    
    // Methods to control the helicopter
    takeOff() {
        this.isFlying = true;
    }
    
    land() {
        this.isFlying = false;
        this.altitude = 0;
    }
    
    moveForward(amount) {
        // Move in the direction of orientation
        this.position[0] += Math.sin(this.orientation) * amount;
        this.position[2] += Math.cos(this.orientation) * amount;
    }
    
    moveUp(amount) {
        // Allow movement regardless of flying state for debugging
        this.altitude += amount;
        
        // Ensure altitude doesn't go below 0 when not flying
        if (!this.isFlying && this.altitude < 0) {
            this.altitude = 0;
        }
        
        // Update the Y position based on altitude
        this.position[1] = this.altitude;
        
        console.log("Helicopter altitude: " + this.altitude);
    }
    
    rotate(angle) {
        this.orientation += angle;
    }
    
    dropBucket() {
        if (this.isFlying && this.hasBucket) {
            this.hasBucket = false;
            // Logic for dropping the bucket could be added here
        }
    }
    
    pickupBucket() {
        if (this.isFlying && !this.hasBucket) {
            this.hasBucket = true;
        }
    }
    
    display() {
        this.scene.pushMatrix();
        
        // Position the helicopter according to its current position and altitude
        this.scene.translate(
            this.position[0],
            this.position[1] + this.altitude, // Add altitude to Y position
            this.position[2]
        );
        
        // Rotate according to orientation
        this.scene.rotate(this.orientation, 0, 1, 0);
        
        // Draw helicopter body
        this.drawBody();
        
        this.scene.popMatrix();
    }
    
    drawBody() {
        // Draw main body (elongated sphere)
        this.scene.pushMatrix();
        this.scene.scale(this.bodyLength/2, this.bodyHeight/2, this.bodyWidth/2);
        this.bodyMaterial.apply();
        this.sphere.display();
        this.scene.popMatrix();
        
        // Draw cockpit (glass dome)
        this.scene.pushMatrix();
        this.scene.translate(this.bodyLength/2 - 1, this.bodyHeight/4, 0);
        this.scene.scale(1.5, 1, 1.5);
        this.glassMaterial.apply();
        this.sphere.display();
        this.scene.popMatrix();
        
        // Draw tail boom
        this.scene.pushMatrix();
        this.scene.translate(-this.bodyLength/2, 0, 0);
        this.scene.rotate(Math.PI/2, 0, 1, 0);
        this.scene.scale(0.4, 0.4, this.tailLength);
        this.bodyMaterial.apply();
        this.cylinder.display();
        this.scene.popMatrix();
        
        // Draw tail fin (vertical)
        this.scene.pushMatrix();
        this.scene.translate(-this.bodyLength/2 - this.tailLength + 1, this.bodyHeight/2, 0);
        this.scene.rotate(Math.PI/2, 1, 0, 0);
        this.scene.scale(1.5, 0.1, 1.5);
        this.bodyMaterial.apply();
        this.cylinder.display();
        this.scene.popMatrix();
        
        // Draw tail rotor hub
        this.scene.pushMatrix();
        this.scene.translate(-this.bodyLength/2 - this.tailLength + 0.5, this.bodyHeight/2, 0.5);
        this.scene.scale(0.3, 0.3, 0.3);
        this.rotorMaterial.apply();
        this.sphere.display();
        this.scene.popMatrix();
        
        // Draw tail rotor blades
        this.scene.pushMatrix();
        this.scene.translate(-this.bodyLength/2 - this.tailLength + 0.5, this.bodyHeight/2, 0.5);
        this.scene.rotate(this.tailRotorAngle * Math.PI/180, 0, 0, 1);
        
        // Blade 1
        this.scene.pushMatrix();
        this.scene.rotate(0, 0, 0, 1);
        this.scene.translate(0, this.tailRotorRadius, 0);
        this.scene.scale(0.2, this.tailRotorRadius, 0.05);
        this.rotorMaterial.apply();
        this.cylinder.display();
        this.scene.popMatrix();
        
        // Blade 2
        this.scene.pushMatrix();
        this.scene.rotate(Math.PI, 0, 0, 1);
        this.scene.translate(0, this.tailRotorRadius, 0);
        this.scene.scale(0.2, this.tailRotorRadius, 0.05);
        this.rotorMaterial.apply();
        this.cylinder.display();
        this.scene.popMatrix();
        
        this.scene.popMatrix();
        
        // Draw main rotor hub
        this.scene.pushMatrix();
        this.scene.translate(0, this.bodyHeight/2 + 0.5, 0);
        this.scene.scale(0.5, 0.5, 0.5);
        this.rotorMaterial.apply();
        this.sphere.display();
        this.scene.popMatrix();
        
        // Draw main rotor shaft
        this.scene.pushMatrix();
        this.scene.translate(0, this.bodyHeight/2, 0);
        this.scene.scale(0.2, 0.5, 0.2);
        this.rotorMaterial.apply();
        this.cylinder.display();
        this.scene.popMatrix();
        
        // Draw main rotor blades
        this.scene.pushMatrix();
        this.scene.translate(0, this.bodyHeight/2 + 0.5, 0);
        this.scene.rotate(this.mainRotorAngle * Math.PI/180, 0, 1, 0);
        
        // Blade 1
        this.scene.pushMatrix();
        this.scene.rotate(0, 0, 1, 0);
        this.scene.translate(this.rotorRadius, 0, 0);
        this.scene.scale(this.rotorRadius, 0.1, 0.5);
        this.rotorMaterial.apply();
        this.cylinder.display();
        this.scene.popMatrix();
        
        // Blade 2
        this.scene.pushMatrix();
        this.scene.rotate(Math.PI, 0, 1, 0);
        this.scene.translate(this.rotorRadius, 0, 0);
        this.scene.scale(this.rotorRadius, 0.1, 0.5);
        this.rotorMaterial.apply();
        this.cylinder.display();
        this.scene.popMatrix();
        
        // Blade 3
        this.scene.pushMatrix();
        this.scene.rotate(Math.PI/2, 0, 1, 0);
        this.scene.translate(this.rotorRadius, 0, 0);
        this.scene.scale(this.rotorRadius, 0.1, 0.5);
        this.rotorMaterial.apply();
        this.cylinder.display();
        this.scene.popMatrix();
        
        // Blade 4
        this.scene.pushMatrix();
        this.scene.rotate(-Math.PI/2, 0, 1, 0);
        this.scene.translate(this.rotorRadius, 0, 0);
        this.scene.scale(this.rotorRadius, 0.1, 0.5);
        this.rotorMaterial.apply();
        this.cylinder.display();
        this.scene.popMatrix();
        
        this.scene.popMatrix();
        
        // Draw landing gear
        this.drawLandingGear();
        
        // Draw water bucket if attached
        if (this.hasBucket) {
            this.drawWaterBucket();
        }
    }
    
    drawLandingGear() {
        this.gearMaterial.apply();
        
        // Left skid
        this.scene.pushMatrix();
        this.scene.translate(0, -this.bodyHeight/2 - 0.5, -this.bodyWidth/2 - 0.3);
        this.scene.rotate(Math.PI/2, 1, 0, 0);
        this.scene.scale(0.15, 0.15, 1.0);
        this.cylinder.display();
        this.scene.popMatrix();
        
        // Right skid
        this.scene.pushMatrix();
        this.scene.translate(0, -this.bodyHeight/2 - 0.5, this.bodyWidth/2 + 0.3);
        this.scene.rotate(Math.PI/2, 1, 0, 0);
        this.scene.scale(0.15, 0.15, 1.0);
        this.cylinder.display();
        this.scene.popMatrix();
        
        // Front left strut
        this.scene.pushMatrix();
        this.scene.translate(this.bodyLength/4, -this.bodyHeight/4, -this.bodyWidth/2);
        this.scene.rotate(Math.PI/8, 1, 0, 0);
        this.scene.scale(0.1, 0.6, 0.1);
        this.cylinder.display();
        this.scene.popMatrix();
        
        // Front right strut
        this.scene.pushMatrix();
        this.scene.translate(this.bodyLength/4, -this.bodyHeight/4, this.bodyWidth/2);
        this.scene.rotate(-Math.PI/8, 1, 0, 0);
        this.scene.scale(0.1, 0.6, 0.1);
        this.cylinder.display();
        this.scene.popMatrix();
        
        // Rear left strut
        this.scene.pushMatrix();
        this.scene.translate(-this.bodyLength/4, -this.bodyHeight/4, -this.bodyWidth/2);
        this.scene.rotate(Math.PI/8, 1, 0, 0);
        this.scene.scale(0.1, 0.6, 0.1);
        this.cylinder.display();
        this.scene.popMatrix();
        
        // Rear right strut
        this.scene.pushMatrix();
        this.scene.translate(-this.bodyLength/4, -this.bodyHeight/4, this.bodyWidth/2);
        this.scene.rotate(-Math.PI/8, 1, 0, 0);
        this.scene.scale(0.1, 0.6, 0.1);
        this.cylinder.display();
        this.scene.popMatrix();
    }
    
    drawWaterBucket() {
        this.bucketMaterial.apply();
        
        // Bucket body
        this.scene.pushMatrix();
        this.scene.translate(0, -this.bodyHeight/2 - 3, 0);
        this.scene.scale(0.8, 1.2, 0.8);
        this.cylinder.display();
        this.scene.popMatrix();
        
        // Bucket bottom
        this.scene.pushMatrix();
        this.scene.translate(0, -this.bodyHeight/2 - 4.2, 0);
        this.scene.rotate(Math.PI, 1, 0, 0);
        this.scene.scale(0.8, 0.8, 0.8);
        this.disk.display();
        this.scene.popMatrix();
        
        // Rope
        this.scene.pushMatrix();
        this.scene.translate(0, -this.bodyHeight/2 - 1.5, 0);
        this.scene.scale(0.1, 1.5, 0.1);
        this.cylinder.display();
        this.scene.popMatrix();
    }
} 