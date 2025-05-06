/*
P: Take off / Ascend
L: Land / Descend to water
W/S: Move forward/backward
A/D: Rotate left/right
U/O: Move up/down
B/N: Drop/pickup bucket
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
        this.cruisingAltitude = 15; // Altitude for cruising
        
        // Tilt animation
        this.tiltAngle = 0;
        this.maxTiltAngle = 15 * Math.PI / 180; // 15 degrees in radians
        this.tiltRecoverySpeed = 0.02;
        
        // Movement flags
        this.isFlying = false;
        this.hasBucket = true;
        this.isBucketDeployed = false;
        this.isWaterFilling = false;
        this.isLanding = false;
        this.isAscending = false;
        this.isMovingForward = false;
        this.isMovingBackward = false;
        
        // Movement parameters
        this.speedFactor = 1.0; // Default speed factor
        this.heliportPosition = [0, 16, 20]; // Position of the heliport
        this.lakePosition = [0, 0, -20]; // Position of the lake (adjust as needed)
        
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
        if (this.isFlying || this.isAscending || this.isLanding) {
            this.mainRotorAngle += this.rotationSpeed * (deltaTime / 50);
            this.tailRotorAngle += this.rotationSpeed * 2 * (deltaTime / 50);
            
            // Keep angles in the range [0, 360]
            this.mainRotorAngle %= 360;
            this.tailRotorAngle %= 360;
        }
        
        // Handle automatic ascent
        if (this.isAscending) {
            this.altitude += 0.2 * this.speedFactor;
            
            if (this.altitude >= this.cruisingAltitude) {
                this.altitude = this.cruisingAltitude;
                this.isAscending = false;
                this.isFlying = true;
                
                // Deploy bucket when reaching cruising altitude
                if (!this.isBucketDeployed) {
                    this.isBucketDeployed = true;
                    this.hasBucket = true;
                    console.log("Bucket deployed");
                }
                
                console.log("Reached cruising altitude");
            }
        }
        
        // Handle automatic landing
        if (this.isLanding) {
            // Move towards heliport
            if (this.distanceToHeliport() > 1) {
                this.moveTowardsHeliport(0.2 * this.speedFactor);
            } else {
                // Descend once over heliport
                this.altitude -= 0.2 * this.speedFactor;
                
                // Retract bucket when landing
                if (this.isBucketDeployed && this.altitude < 5) {
                    this.isBucketDeployed = false;
                    console.log("Bucket retracted");
                }
                
                if (this.altitude <= 0.5) {
                    this.altitude = 0.5;
                    this.isLanding = false;
                    this.isFlying = false;
                    console.log("Landed on heliport");
                }
            }
        }
        
        // Handle water filling
        if (this.isWaterFilling) {
            // Fill the bucket with water
            console.log("Filling bucket with water");
            this.hasBucket = true;
            this.isWaterFilling = false;
        }
        
        // Handle tilt animation
        if (this.isMovingForward) {
            // Tilt forward when moving forward
            this.tiltAngle = -this.maxTiltAngle;
        } else if (this.isMovingBackward) {
            // Tilt backward when moving backward
            this.tiltAngle = this.maxTiltAngle;
        } else {
            // Gradually return to neutral position
            if (this.tiltAngle < 0) {
                this.tiltAngle += this.tiltRecoverySpeed;
                if (this.tiltAngle > 0) this.tiltAngle = 0;
            } else if (this.tiltAngle > 0) {
                this.tiltAngle -= this.tiltRecoverySpeed;
                if (this.tiltAngle < 0) this.tiltAngle = 0;
            }
        }
        
        // Reset movement flags for next frame
        this.isMovingForward = false;
        this.isMovingBackward = false;
    }
    
    // Calculate distance to heliport
    distanceToHeliport() {
        const dx = this.position[0] - this.heliportPosition[0];
        const dz = this.position[2] - this.heliportPosition[2];
        return Math.sqrt(dx*dx + dz*dz);
    }
    
    // Calculate distance to lake
    distanceToLake() {
        const dx = this.position[0] - this.lakePosition[0];
        const dz = this.position[2] - this.lakePosition[2];
        return Math.sqrt(dx*dx + dz*dz);
    }
    
    // Move towards heliport
    moveTowardsHeliport(speed) {
        const dx = this.heliportPosition[0] - this.position[0];
        const dz = this.heliportPosition[2] - this.position[2];
        const distance = Math.sqrt(dx*dx + dz*dz);
        
        if (distance > 0) {
            this.position[0] += (dx / distance) * speed;
            this.position[2] += (dz / distance) * speed;
            
            // Update orientation to face direction of movement
            this.orientation = Math.atan2(dx, dz);
        }
    }
    
    // Methods to control the helicopter
    takeOff() {
        if (!this.isFlying && !this.isAscending) {
            console.log("Taking off");
            this.isAscending = true;
            this.isLanding = false;
        } else if (this.isFlying) {
            // If already flying, just ascend
            this.moveUp(0.3 * this.speedFactor);
        }
    }
    
    land() {
        if (this.isFlying) {
            if (this.distanceToLake() < 10 && !this.hasBucket) {
                // If over lake and bucket is empty, descend to fill bucket
                console.log("Descending to lake");
                this.isWaterFilling = true;
                this.moveUp(-0.3 * this.speedFactor);
            } else {
                // Otherwise, initiate landing sequence
                console.log("Initiating landing sequence");
                this.isLanding = true;
                this.isFlying = false;
                this.isAscending = false;
            }
        }
    }
    
    /**
     * Move the helicopter forward or backward based on its current orientation
     * @param {number} amount - Amount to move (positive for forward, negative for backward)
     */
    moveForward(amount) {
        if (this.isFlying) {
            // Move in the direction the helicopter is facing
            this.position[0] += Math.sin(this.orientation) * amount * this.speedFactor;
            this.position[2] += Math.cos(this.orientation) * amount * this.speedFactor;
            
            // Set flag for tilt animation
            if (amount > 0) {
                this.isMovingForward = true;
            } else if (amount < 0) {
                this.isMovingBackward = true;
            }
        }
    }
    
    moveUp(amount) {
        if (this.isFlying) {
            this.altitude += amount * this.speedFactor;
            
            // Ensure altitude doesn't go below minimum cruising altitude
            if (this.altitude < 5) {
                this.altitude = 5;
            }
        }
    }
    
    rotate(angle) {
        if (this.isFlying) {
            this.orientation += angle * this.speedFactor;
        }
    }
    
    dropBucket() {
        if (this.isFlying && this.hasBucket) {
            this.hasBucket = false;
            console.log("Bucket dropped");
        }
    }
    
    pickupBucket() {
        if (this.isFlying && !this.hasBucket) {
            this.hasBucket = true;
            console.log("Bucket picked up");
        }
    }
    
    setSpeedFactor(factor) {
        this.speedFactor = factor;
    }
    
    display() {
        this.scene.pushMatrix();
        
        // Position the helicopter according to its current position and altitude
        this.scene.translate(
            this.position[0],
            this.position[1] + this.altitude + 1,
            this.position[2]
        );
        
        // Rotate according to orientation
        this.scene.rotate(this.orientation, 0, 1, 0);
        
        // Apply tilt (pitch) for forward/backward movement
        this.scene.rotate(this.tiltAngle, 0, 0, 1);
        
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
        
        // Draw water bucket if attached and deployed
        if (this.hasBucket && this.isBucketDeployed) {
            this.drawWaterBucket();
        }
        
        this.scene.popMatrix();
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

    /**
     * Move the helicopter in the direction the camera is facing
     * @param {number} amount - Amount to move (positive for forward, negative for backward)
     */
    moveRelativeToCamera(amount) {
        if (this.isFlying) {
            // Get camera direction vector (normalized)
            const camera = this.scene.camera;
            const cameraDirection = [
                camera.target[0] - camera.position[0],
                0, // Ignore vertical component to keep helicopter at same altitude
                camera.target[2] - camera.position[2]
            ];
            
            // Normalize the direction vector
            const length = Math.sqrt(cameraDirection[0] * cameraDirection[0] + cameraDirection[2] * cameraDirection[2]);
            cameraDirection[0] /= length;
            cameraDirection[2] /= length;
            
            // Move helicopter in camera direction
            this.position[0] += cameraDirection[0] * amount * this.speedFactor;
            this.position[2] += cameraDirection[2] * amount * this.speedFactor;
            
            // Set flag for tilt animation based on helicopter's orientation relative to movement
            // Calculate dot product between helicopter's forward vector and movement direction
            const heliForward = [Math.sin(this.orientation), 0, Math.cos(this.orientation)];
            const dotProduct = heliForward[0] * cameraDirection[0] + heliForward[2] * cameraDirection[2];
            
            if (amount > 0) {
                // Moving forward - tilt forward if moving in roughly the same direction as facing
                if (dotProduct > 0) {
                    this.isMovingForward = true;
                } else {
                    this.isMovingBackward = true;
                }
            } else if (amount < 0) {
                // Moving backward - tilt backward if moving in roughly the opposite direction as facing
                if (dotProduct > 0) {
                    this.isMovingBackward = true;
                } else {
                    this.isMovingForward = true;
                }
            }
        }
    }

    /**
     * Strafe the helicopter perpendicular to the camera's facing direction
     * @param {number} amount - Amount to strafe (positive for right, negative for left)
     */
    strafeRelativeToCamera(amount) {
        if (this.isFlying) {
            // Get camera direction vector
            const camera = this.scene.camera;
            const cameraDirection = [
                camera.target[0] - camera.position[0],
                0,
                camera.target[2] - camera.position[2]
            ];
            
            // Normalize the direction vector
            const length = Math.sqrt(cameraDirection[0] * cameraDirection[0] + cameraDirection[2] * cameraDirection[2]);
            cameraDirection[0] /= length;
            cameraDirection[2] /= length;
            
            // Calculate perpendicular vector (right vector)
            const rightVector = [
                cameraDirection[2],
                0,
                -cameraDirection[0]
            ];
            
            // Move helicopter perpendicular to camera direction
            this.position[0] += rightVector[0] * amount * this.speedFactor;
            this.position[2] += rightVector[2] * amount * this.speedFactor;
            
            // Update helicopter orientation to match movement direction
            if (Math.abs(amount) > 0.1) {
                // Only update orientation for significant strafing
                this.orientation = Math.atan2(rightVector[0], rightVector[2]);
            }
        }
    }
} 