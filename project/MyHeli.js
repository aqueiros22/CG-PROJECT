/*
P: Take off / Ascend
L: Land / Descend to water
W/S: Move forward/backward
A/D: Rotate left/right
U/O: Move up/down
B/N: Drop/pickup bucket
R: Reset helicopter to initial state
*/

import { CGFobject, CGFappearance, CGFtexture } from '../lib/CGF.js';
import { MySphere } from './MySphere.js';
import { MyCylinder } from './MyCylinder.js';
import { MyWaterDrops } from './MyWaterDrops.js';
import { MyWaterSplash } from './MyWaterSplash.js';

/**
 * MyHeli - A helicopter model with animated parts
 * @constructor
 * @param {CGFscene} scene - Reference to MyScene object
 * @param {CGFtexture} bucketTexture - Texture for the water bucket
 * @param {CGFtexture} ropeTexture - Texture for the rope
 * @param {CGFtexture} waterTexture - Texture for water in the bucket
 */
export class MyHeli extends CGFobject {
    constructor(scene, bucketTexture = null, ropeTexture = null, waterTexture = null) {
        super(scene);
        
        // Store the textures
        this.bucketTexture = bucketTexture;
        this.ropeTexture = ropeTexture;
        this.waterTexture = waterTexture;
        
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
        this.rotationSpeed = 0; // Começa desligado
        this.targetRotationSpeed = 5; // Velocidade normal
        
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
        this.isStartingUp = false; // Novo estado para arranque das hélices
        this.isStopping = false; // Novo estado para paragem das hélices
        
        // Movement parameters
        this.speedFactor = 1.0; // Default speed factor
        this.heliportPosition = [0, 16, 20]; // Position of the heliport
        this.lakePosition = [0, 0.1, 60]; // Match the updated lake position
        
        // Additional state variables for water collection
        this.isDescendingToWater = false;
        this.targetAltitude = 2;
        this.previousAltitude = 0;
        this.bucketFilled = false;
        
        // Add roll animation properties
        this.rollAngle = 0;
        this.maxRollAngle = 20 * Math.PI / 180; // 20 degrees in radians
        this.rollRecoverySpeed = 0.02;
        this.isRotatingLeft = false;
        this.isRotatingRight = false;
        
        // Create water drops animation
        this.waterDrops = new MyWaterDrops(scene);
        
        // Create primitives
        this.initPrimitives();
        
        // Create materials and textures
        this.initMaterials();
        
        // Initialize water splashes array
        this.waterSplashes = [];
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
        this.bodyMaterial.setShininess(70.0);
        
        // Glass material (light black)
        this.glassMaterial = new CGFappearance(this.scene);
        this.glassMaterial.setAmbient(0.1, 0.1, 0.1, 0.7); // Light black ambient
        this.glassMaterial.setDiffuse(0.2, 0.2, 0.2, 0.7); // Light black diffuse
        this.glassMaterial.setSpecular(1, 1, 1, 1.0); // High specular for shine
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
        
        // Bucket material (metallic gray)
        this.bucketMaterial = new CGFappearance(this.scene);
        this.bucketMaterial.setAmbient(0.2, 0.2, 0.2, 1.0);
        this.bucketMaterial.setDiffuse(0.6, 0.6, 0.6, 1.0);
        this.bucketMaterial.setSpecular(0.8, 0.8, 0.8, 1.0);
        this.bucketMaterial.setShininess(50.0);
        
        // Apply bucket texture if provided
        if (this.bucketTexture) {
            this.bucketMaterial.setTexture(this.bucketTexture);
            this.bucketMaterial.setTextureWrap('REPEAT', 'REPEAT');
        }
        
        // Rope material (tan/brown)
        this.ropeMaterial = new CGFappearance(this.scene);
        this.ropeMaterial.setAmbient(0.2, 0.15, 0.1, 1.0);
        this.ropeMaterial.setDiffuse(0.6, 0.45, 0.3, 1.0);
        this.ropeMaterial.setSpecular(0.1, 0.1, 0.1, 1.0);
        this.ropeMaterial.setShininess(5.0);
        
        // Apply rope texture if provided
        if (this.ropeTexture) {
            this.ropeMaterial.setTexture(this.ropeTexture);
            this.ropeMaterial.setTextureWrap('REPEAT', 'REPEAT');
        }
        
        // Load textures
        this.bodyTexture = new CGFtexture(this.scene, 'textures/helicopter_body.jpg');
        this.glassTexture = new CGFtexture(this.scene, 'textures/helicopter_glass.jpg');
        
        // Apply textures
        this.bodyMaterial.setTexture(this.bodyTexture);
        this.glassMaterial.setTexture(this.glassTexture);
    }
    
    update(deltaTime) {
        // --- HELIPORT BLINK/LIGHTS CONTROL ---
        // Só ativa se perto do heliporto
        const nearHeliport = this.distanceToHeliport() < 30;
        if ((this.isStartingUp || this.isAscending) && nearHeliport) {
            if (this.scene && this.scene.helipadBlinkType !== 'UP') {
                if (this.scene.startHelipadBlink) this.scene.startHelipadBlink('UP');
                this.scene.building.setHelipadLightsActive(true);
            }
        } else if ((this.isLanding || this.isStopping) && nearHeliport) {
            if (this.scene && this.scene.helipadBlinkType !== 'DOWN') {
                if (this.scene.startHelipadBlink) this.scene.startHelipadBlink('DOWN');
            }
            if (this.scene && this.scene.building && this.scene.building.setHelipadLightsActive) {
                this.scene.building.setHelipadLightsActive(true);
            }
        } else {
            if (this.scene && this.scene.helipadBlinkActive) {
                if (this.scene.stopHelipadBlink) this.scene.stopHelipadBlink();
            }
            if (this.scene && this.scene.building && this.scene.building.setHelipadLightsActive) {
                this.scene.building.setHelipadLightsActive(false);
            }
        }
        
        // Startup gradual das hélices
        if (this.isStartingUp) {
            if (this.rotationSpeed < this.targetRotationSpeed) {
                this.rotationSpeed += 0.05; // Aumenta gradualmente
                if (this.rotationSpeed > this.targetRotationSpeed)
                    this.rotationSpeed = this.targetRotationSpeed;
            } else {
                // Quando atingir a velocidade, inicia subida
                this.isStartingUp = false;
                this.isAscending = true;
                console.log("Rotors at speed, taking off");
            }
            // Rodar hélices mesmo durante o arranque
            this.mainRotorAngle += this.rotationSpeed * 5 * (deltaTime / 50);
            this.tailRotorAngle += this.rotationSpeed * 10 * (deltaTime / 50);
            this.mainRotorAngle %= 360;
            this.tailRotorAngle %= 360;
        } else if (this.isStopping) {
            // Desaceleração gradual das hélices
            if (this.rotationSpeed > 0) {
                this.rotationSpeed -= 0.05;
                if (this.rotationSpeed < 0) this.rotationSpeed = 0;
            } else {
                this.rotationSpeed = 0;
                this.isStopping = false;
                console.log("Rotors stopped");
            }
            // Rodar hélices enquanto desaceleram
            this.mainRotorAngle += this.rotationSpeed * 5 * (deltaTime / 50);
            this.tailRotorAngle += this.rotationSpeed * 10 * (deltaTime / 50);
            this.mainRotorAngle %= 360;
            this.tailRotorAngle %= 360;
        } else {
            // Update rotor animations
            if (this.isFlying || this.isAscending || this.isLanding || this.isDescendingToWater) {
                this.mainRotorAngle += this.rotationSpeed * 5 * (deltaTime / 50);
                this.tailRotorAngle += this.rotationSpeed * 10 * (deltaTime / 50);
                
                // Keep angles in the range [0, 360]
                this.mainRotorAngle %= 360;
                this.tailRotorAngle %= 360;
            }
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
        
        // Handle automatic landing to heliport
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
                    this.isStopping = true;
                    console.log("Landing complete, stopping rotors");
                }
            }
        }
        
        // Handle descending to water for filling
        if (this.isDescendingToWater) {
            // Move towards lake center if not directly over it
            if (this.distanceToLake() > 5) {
                this.moveTowardsLake(0.2 * this.speedFactor);
            } else {
                // Descend to water level
                if (this.altitude > -15) { 
                    this.altitude -= 0.2 * this.speedFactor;
                    // Ensure bucket is deployed
                    if (!this.isBucketDeployed) {
                        this.isBucketDeployed = true;
                    }
                } else {
                    // At water level, fill bucket
                    this.altitude = -15;
                    this.hasBucket = true;
                    this.bucketFilled = true;
                    console.log("Bucket filled with water");
                    if (this.scene.lake && typeof this.scene.lake.boostWaves === 'function') {
                        this.scene.lake.boostWaves();
                    }
                    // Adiciona splash na posição do balde
                    if (typeof MyWaterSplash !== 'undefined') {
                        // Posição exata do centro do balde
                        const bucketY = this.position[1] + this.altitude - this.bodyHeight/2 - 2.5;
                        const splash = new MyWaterSplash(
                            this.scene,
                            [this.position[0], bucketY, this.position[2]]
                        );
                        splash.start(this.scene.lastUpdateTime, [this.position[0], bucketY+2.5, this.position[2]]);
                        this.waterSplashes.push(splash);
                    }
                    this.isDescendingToWater = false;
                    this.isWaterFilling = false;
                    this.isAscending = true;
                    this.cruisingAltitude = this.previousAltitude;
                    console.log("Ascending back to cruising altitude");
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
        
        // Handle tilt animation for forward/backward movement
        if (this.isMovingForward) {
            // Tilt forward
            this.tiltAngle = Math.max(this.tiltAngle - 0.01 * this.speedFactor, -this.maxTiltAngle);
            this.isMovingForward = false;
        } else if (this.isMovingBackward) {
            // Tilt backward
            this.tiltAngle = Math.min(this.tiltAngle + 0.01 * this.speedFactor, this.maxTiltAngle);
            this.isMovingBackward = false;
        } else {
            // Recover from tilt
            if (this.tiltAngle > 0) {
                this.tiltAngle = Math.max(0, this.tiltAngle - this.tiltRecoverySpeed);
            } else if (this.tiltAngle < 0) {
                this.tiltAngle = Math.min(0, this.tiltAngle + this.tiltRecoverySpeed);
            }
        }
        
        // Handle roll animation for left/right rotation
        if (this.isRotatingLeft) {
            // Roll left
            this.rollAngle = Math.min(this.rollAngle + 0.01 * this.speedFactor, this.maxRollAngle);
            this.isRotatingLeft = false;
        } else if (this.isRotatingRight) {
            // Roll right
            this.rollAngle = Math.max(this.rollAngle - 0.01 * this.speedFactor, -this.maxRollAngle);
            this.isRotatingRight = false;
        } else {
            // Recover from roll
            if (this.rollAngle > 0) {
                this.rollAngle = Math.max(0, this.rollAngle - this.rollRecoverySpeed);
            } else if (this.rollAngle < 0) {
                this.rollAngle = Math.min(0, this.rollAngle + this.rollRecoverySpeed);
            }
        }
        
        // Update water drops animation if active
        if (this.waterDrops && this.waterDrops.isActive) {
            this.waterDrops.update(this.scene.lastUpdateTime);
        }
            
        // Atualiza todos os splashes ativos
        this.waterSplashes = this.waterSplashes.filter(splash => {
            if (splash.isActive) {
                splash.update(this.scene.lastUpdateTime);
                return true;
            }
            return false;
        });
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
    
    // Move towards lake center
    moveTowardsLake(speed) {
        const dx = this.lakePosition[0] - this.position[0];
        const dz = this.lakePosition[2] - this.position[2];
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
        if (!this.isFlying && !this.isAscending && !this.isStartingUp) {
            console.log("Starting up rotors");
            this.isStartingUp = true;
            this.isLanding = false;
        } else if (this.isFlying) {
            // Se já está a voar, sobe normalmente
            this.moveUp(0.3 * this.speedFactor);
        }
    }
    
    /**
     * Initiate landing sequence or water collection based on position
     */
    land() {
 
        if (this.isFlying && !this.bucketFilled) {
            // Check if helicopter is over the lake AND bucket is not filled
            if (this.distanceToLake() < 15) {
                // If over lake and bucket empty, descend to fill bucket
                console.log("Descending to lake to fill bucket");
                this.isWaterFilling = true;
                this.isLanding = false;
                this.isFlying = false;
                this.isAscending = false;
                
                // Store current altitude to return to after filling
                this.previousAltitude = this.altitude;
                
                // Descend to water level
                this.targetAltitude = -13; // Low altitude just above water
                this.isDescendingToWater = true;
            } else {
                // Otherwise, initiate landing sequence to heliport
                // This includes: not over lake, or over lake but bucket already filled
                console.log("Initiating landing sequence to heliport");
                this.isLanding = true;
                this.isFlying = false;
                this.isAscending = false;
                this.isWaterFilling = false;
                this.isDescendingToWater = false;
            }
        } else {
            console.log("Cannot land - helicopter is not flying or bucket is filled");
        }
    }
    
    /**
     * Move the helicopter forward or backward based on its current orientation
     * @param {number} amount - Amount to move (positive for forward, negative for backward)
     */
    moveForward(amount) {
        if (this.isFlying) {
            // Move in the direction the helicopter is facing
            this.position[0] += Math.sin(this.orientation + 1.5708) * amount * this.speedFactor;
            this.position[2] += Math.cos(this.orientation + 1.5708) * amount * this.speedFactor;
            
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
    
    /**
     * Rotate the helicopter around its vertical axis
     * @param {number} angle - Angle to rotate in radians (positive for right, negative for left)
     */
    rotate(angle) {
        if (this.isFlying) {
            this.orientation += angle * this.speedFactor;
            
            // Set flags for roll animation
            if (angle > 0) {
                this.isRotatingRight = true;
            } else if (angle < 0) {
                this.isRotatingLeft = true;
            }
        }
    }
    
    dropBucket() {
        if (this.isFlying && this.hasBucket) {
            // Check if bucket is filled with water
            if (this.bucketFilled) {
                console.log("Cannot drop bucket - bucket is filled with water");
                return;
            }
            
            this.hasBucket = false;
            console.log("Bucket dropped");
        } else {
            if (!this.isFlying) {
                console.log("Cannot drop bucket - helicopter is not flying");
            }
            if (!this.hasBucket) {
                console.log("Cannot drop bucket - no bucket attached");
            }
        }
    }
    
    pickupBucket() {
        if (this.isFlying && !this.hasBucket) {
            this.hasBucket = true;
            console.log("Bucket picked up");
        } else {
            if (!this.isFlying) {
                console.log("Cannot pick up bucket - helicopter is not flying");
            }
            if (this.hasBucket) {
                console.log("Cannot pick up bucket - bucket is already attached");
            }
        }
    }
    
    setSpeedFactor(factor) {
        this.speedFactor = factor;
    }
    
    /**
     * Reset helicopter to initial state at heliport
     */
    reset() {
        console.log("Resetting helicopter to initial state");
        
        // Reset position and orientation
        this.position = [0, 16, 20];
        this.orientation = 0;
        this.altitude = 0;
        
        // Reset animation properties
        this.mainRotorAngle = 0;
        this.tailRotorAngle = 0;
        this.rotationSpeed = 0;
        this.targetRotationSpeed = 5;
        
        // Reset tilt and roll angles
        this.tiltAngle = 0;
        this.rollAngle = 0;
        
        // Reset all movement flags to initial state
        this.isFlying = false;
        this.hasBucket = true;
        this.isBucketDeployed = false;
        this.isWaterFilling = false;
        this.isLanding = false;
        this.isAscending = false;
        this.isMovingForward = false;
        this.isMovingBackward = false;
        this.isStartingUp = false;
        this.isStopping = false;
        this.isDescendingToWater = false;
        this.isRotatingLeft = false;
        this.isRotatingRight = false;
        
        // Reset bucket and water state
        this.bucketFilled = false;
        
        // Reset target altitudes
        this.cruisingAltitude = 15;
        this.targetAltitude = 2;
        this.previousAltitude = 0;
        
        
        
        console.log("Helicopter reset complete - ready for takeoff");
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
        
        // Apply roll for left/right rotation
        this.scene.rotate(this.rollAngle, 1, 0, 0);
        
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
        this.scene.scale(1, 0.1, 1);
        this.bodyMaterial.apply();
        this.cylinder.display();
        this.scene.popMatrix();
        
        // Draw tail rotor hub
        this.scene.pushMatrix();
        this.scene.translate(-this.bodyLength/2 - this.tailLength + 1, this.bodyHeight/2, 0.27);
        this.scene.scale(0.3, 0.3, 0.3);
        this.rotorMaterial.apply();
        this.sphere.display();
        this.scene.popMatrix();
        
        // Draw tail rotor blades
        this.scene.pushMatrix();
        this.scene.translate(-this.bodyLength/2 - this.tailLength + 1, this.bodyHeight/2, 0.27);
        this.scene.rotate(this.tailRotorAngle * Math.PI/180, 0, 0, 1);
        
        // Blade 1
        this.scene.pushMatrix();
        this.scene.rotate(0, 0, 0, 1);
        this.scene.translate(0, this.tailRotorRadius - 0.8, 0);
        this.scene.scale(0.2, this.tailRotorRadius + 0.3, 0.05);
        this.rotorMaterial.apply();
        this.cylinder.display();
        this.scene.popMatrix();
        
        // Blade 2
        this.scene.pushMatrix();
        this.scene.rotate(Math.PI, 0, 0, 1);
        this.scene.translate(0, this.tailRotorRadius - 0.8, 0);
        this.scene.scale(0.2, this.tailRotorRadius + 0.3, 0.05);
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
        this.scene.translate(this.rotorRadius - 1, 0, 0);
        this.scene.scale(this.rotorRadius - 1.2, 0.1, 0.5);
        this.rotorMaterial.apply();
        this.cylinder.display();
        this.scene.popMatrix();
        
        // Blade 2
        this.scene.pushMatrix();
        this.scene.rotate(Math.PI, 0, 1, 0);
        this.scene.translate(this.rotorRadius - 1, 0, 0);
        this.scene.scale(this.rotorRadius - 1.2, 0.1, 0.5);
        this.rotorMaterial.apply();
        this.cylinder.display();
        this.scene.popMatrix();
        
        // Blade 3
        this.scene.pushMatrix();
        this.scene.rotate(Math.PI/2, 0, 1, 0);
        this.scene.translate(this.rotorRadius - 1, 0, 0);
        this.scene.scale(this.rotorRadius - 1.2, 0.1, 0.5);
        this.rotorMaterial.apply();
        this.cylinder.display();
        this.scene.popMatrix();
        
        // Blade 4
        this.scene.pushMatrix();
        this.scene.rotate(-Math.PI/2, 0, 1, 0);
        this.scene.translate(this.rotorRadius - 1, 0, 0);
        this.scene.scale(this.rotorRadius - 1.2, 0.1, 0.5);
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
        
        // Display water drops if active - IMPORTANT: display outside the helicopter's matrix
        if (this.waterDrops && this.waterDrops.isActive) {
            this.waterDrops.display();
        }
        
        // Exibe todos os splashes ativos
        for (const splash of this.waterSplashes) {
            if (splash.isActive) splash.display();
        }
    }
    
    drawLandingGear() {
        this.gearMaterial.apply();
        
        // Front left strut
        this.scene.pushMatrix();
        this.scene.translate(this.bodyLength/4, -this.bodyHeight/4 - 1, -this.bodyWidth/2);
        this.scene.rotate(Math.PI/8, 1, 0, 0);
        this.scene.scale(0.1, 1, 0.1);
        this.cylinder.display();
        this.scene.popMatrix();
        
        // Front right strut
        this.scene.pushMatrix();
        this.scene.translate(this.bodyLength/4, -this.bodyHeight/4 - 1, this.bodyWidth/2);
        this.scene.rotate(-Math.PI/8, 1, 0, 0);
        this.scene.scale(0.1, 1, 0.1);
        this.cylinder.display();
        this.scene.popMatrix();
        
        // Rear left strut
        this.scene.pushMatrix();
        this.scene.translate(-this.bodyLength/4, -this.bodyHeight/4 - 1, -this.bodyWidth/2);
        this.scene.rotate(Math.PI/8, 1, 0, 0);
        this.scene.scale(0.1, 1, 0.1);
        this.cylinder.display();
        this.scene.popMatrix();
        
        // Rear right strut
        this.scene.pushMatrix();
        this.scene.translate(-this.bodyLength/4, -this.bodyHeight/4 - 1, this.bodyWidth/2);
        this.scene.rotate(-Math.PI/8, 1, 0, 0);
        this.scene.scale(0.1, 1, 0.1);
        this.cylinder.display();
        this.scene.popMatrix();
    }
    
    drawWaterBucket() {
        // Apply different material if bucket is filled with water
        if (this.bucketFilled) {
            // Water-filled bucket material (darker blue with water effect)
            const filledBucketMaterial = new CGFappearance(this.scene);
            
            // Keep the bucket texture even when filled
            if (this.bucketTexture) {
                filledBucketMaterial.setTexture(this.bucketTexture);
                filledBucketMaterial.setTextureWrap('REPEAT', 'REPEAT');
            }
            
            filledBucketMaterial.apply();
            
            // Bucket body
            this.scene.pushMatrix();
            this.scene.translate(0, -this.bodyHeight/2 - 2.5, 0);
            this.scene.scale(0.8, 1.2, 0.8);
            this.cylinder.display();
            this.scene.popMatrix();
            
            // Add water surface at the top of the bucket if we have a water texture
            if (this.waterTexture) {
                // Create water surface material
                const waterMaterial = new CGFappearance(this.scene);
                waterMaterial.setAmbient(0.1, 0.2, 0.3, 1.0);
                waterMaterial.setDiffuse(0.2, 0.4, 0.6, 1.0);
                waterMaterial.setSpecular(0.5, 0.5, 0.5, 1.0);
                waterMaterial.setShininess(100.0);
                waterMaterial.setTexture(this.waterTexture);
                waterMaterial.setTextureWrap('REPEAT', 'REPEAT');
                
                waterMaterial.apply();
                
                // Draw water surface as a disk at the top of the bucket
                this.scene.pushMatrix();
                this.scene.translate(0, -this.bodyHeight/2 - 1.3, 0); // Position at the top of the bucket
                this.scene.scale(0.8, 0.05, 0.8); // Slightly smaller than the bucket diameter
                this.cylinder.display();
                
                this.scene.popMatrix();
            }
        } else {
            // Empty bucket
            this.bucketMaterial.apply();
            
            // Bucket body
            this.scene.pushMatrix();
            this.scene.translate(0, -this.bodyHeight/2 - 2.5, 0);
            this.scene.scale(0.8, 1.2, 0.8);
            this.cylinder.display();
            this.scene.popMatrix();
        }
        
        // Rope - use rope material
        this.ropeMaterial.apply();
        this.scene.pushMatrix();
        this.scene.translate(0, -this.bodyHeight/2 - 1.5, 0);
        this.scene.scale(0.1, 1.5, 0.1);
        this.cylinder.display();
        this.scene.popMatrix();
    }
    
    /**
     * Drop water from the bucket onto a fire
     */
    dropWater() {
        if (this.isFlying && this.bucketFilled) {
            console.log("Dropping water from bucket");
            
            // Check if helicopter is over a fire
            const fireUnderHelicopter = this.scene.isFireUnderHelicopter(this.position);
            
            // Start water drops animation
            this.waterDrops.start(this.scene.lastUpdateTime, [
                this.position[0], 
                this.position[1] + this.altitude - this.bodyHeight/2 - 2.5, 
                this.position[2]
            ]);
            
            if (fireUnderHelicopter) {
                console.log("Water dropped on fire!");
                
                // Empty the bucket after a delay to allow animation to play
                setTimeout(() => {
                    // Empty the bucket
                    this.bucketFilled = false;
                    
                    // Extinguish the fire
                    this.scene.extinguishFire();
                }, 1750); // 1,75 second delay
                
                return true;
            } else {
                console.log("No fire under helicopter");
                
                // Empty the bucket after a delay to allow animation to play
                setTimeout(() => {
                    // Empty the bucket anyway
                    this.bucketFilled = false;
                }, 1000); // 1 second delay
                
                return false;
            }
        } else {
            if (!this.isFlying) {
                console.log("Cannot drop water while not flying");
            }
            if (!this.bucketFilled) {
                console.log("Bucket is not filled with water");
            }
            if (!this.isBucketDeployed) {
                console.log("Bucket is not deployed");
            }
            
            return false;
        }
    }
}