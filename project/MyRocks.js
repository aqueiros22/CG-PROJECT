import { CGFobject, CGFappearance, CGFtexture } from '../lib/CGF.js';
import { MySphere } from './MySphere.js';

/**
 * MyRocks - Creates a collection of rocks around a lake
 * @constructor
 * @param {CGFscene} scene - Reference to MyScene object
 * @param {number} numRocks - Number of rocks to create
 * @param {Array} lakePosition - Position of the lake center [x, y, z]
 * @param {number} lakeWidth - Width of the lake
 * @param {number} lakeLength - Length of the lake
 */
export class MyRocks extends CGFobject {
    constructor(scene, numRocks = 80, lakePosition = [0, 0.1, 60], lakeWidth = 45, lakeLength = 40) {
        super(scene);
        this.numRocks = numRocks;
        this.lakePosition = lakePosition;
        this.lakeWidth = lakeWidth;
        this.lakeLength = lakeLength;
        
        // Create rock primitive (slightly flattened sphere)
        this.rockPrimitive = new MySphere(this.scene, 16, 8);
        
        // Create rock material
        this.rockMaterial = new CGFappearance(this.scene);
        this.rockMaterial.setAmbient(0.4, 0.4, 0.4, 1.0);
        this.rockMaterial.setDiffuse(0.6, 0.6, 0.6, 1.0);
        this.rockMaterial.setSpecular(0.2, 0.2, 0.2, 1.0);
        this.rockMaterial.setShininess(10.0);
        
        // Load rock texture
        this.rockTexture = new CGFtexture(this.scene, 'textures/rock.jpg');
        this.rockMaterial.setTexture(this.rockTexture);
        
        // Generate rocks with random positions, sizes, and orientations
        this.generateRocks();
    }
    
    /**
     * Generate random rocks around the lake
     */
    generateRocks() {
        this.rocks = [];
        
        // Parameters for rock placement
        const minMargin = 0.2; // Minimum distance from lake edge (closer to edge)
        const maxMargin = 1.5; // Maximum distance from lake edge (reduced for tighter border)
        
        // Number of points to sample around the lake perimeter
        const numPerimeterPoints = this.numRocks * 2; // Sample more points than rocks
        const angleStep = (2 * Math.PI) / numPerimeterPoints;
        
        // Generate candidate positions along the lake perimeter
        const candidatePositions = [];
        
        // Sample points around the lake's irregular perimeter
        for (let i = 0; i < numPerimeterPoints; i++) {
            const angle = i * angleStep;
            
            // Get base position on a perfect oval
            const ovalX = Math.cos(angle) * (this.lakeWidth / 2);
            const ovalZ = Math.sin(angle) * (this.lakeLength / 2);
            
            // Add irregularity to match the lake's shape
            // These formulas should match the lake's edge generation in MyLake.js
            const distFromCenter = Math.sqrt(ovalX * ovalX + ovalZ * ovalZ) / (this.lakeWidth / 2);
            
            // Create irregular edge with noise patterns similar to the lake
            let edgeNoise = 0;
            
            // Apply different noise patterns based on position
            if (distFromCenter > 0.4) {
                // Calculate angle for directional features
                const noiseAngle = Math.atan2(ovalZ, ovalX);
                
                // Create a few larger coves/peninsulas
                const largeCoves = 0.25 * Math.sin(noiseAngle * 3 + 1.5) * Math.pow((distFromCenter - 0.4) / 0.6, 1.5);
                
                // Add medium-sized shoreline variations
                const mediumVariations = 0.15 * Math.sin(noiseAngle * 5 + 2.3) * Math.sin(ovalX * 0.1 + ovalZ * 0.1) * 
                                        Math.pow((distFromCenter - 0.4) / 0.6, 1.2);
                
                // Add small detailed variations
                const smallDetails = 0.08 * Math.sin(ovalX * 0.3 + ovalZ * 0.3) * Math.cos(noiseAngle * 8) * 
                                    Math.pow((distFromCenter - 0.4) / 0.6, 0.8);
                
                // Combine all noise patterns
                edgeNoise = largeCoves + mediumVariations + smallDetails;
                
                // Ensure the lake doesn't get too small in any area
                edgeNoise = Math.min(edgeNoise, 0.5);
            }
            
            // Apply the noise to the oval coordinates
            const irregularX = ovalX * (1 + edgeNoise);
            const irregularZ = ovalZ * (1 + edgeNoise);
            
            // Add random margin outside the lake edge
            const margin = minMargin + Math.random() * (maxMargin - minMargin);
            const marginFactor = 1.0 + margin / Math.sqrt(irregularX * irregularX + irregularZ * irregularZ);
            
            // Final position with margin
            const x = this.lakePosition[0] + irregularX * marginFactor;
            const z = this.lakePosition[2] + irregularZ * marginFactor;
            
            // Add to candidate positions
            candidatePositions.push({
                position: [x, this.lakePosition[1], z],
                angle: angle
            });
        }
        
        // Shuffle candidate positions to get random distribution
        this.shuffleArray(candidatePositions);
        
        // Place rocks at candidate positions, checking for collisions
        let rocksPlaced = 0;
        for (const candidate of candidatePositions) {
            if (rocksPlaced >= this.numRocks) break;
            
            // Random size (smaller rocks are more common)
            const sizeVariation = Math.random() * 0.7 + 0.3; // 0.3 to 1.0
            const size = {
                x: 0.5 + Math.random() * 1.5 * sizeVariation,
                y: 0.3 + Math.random() * 0.7 * sizeVariation, // Flatter in Y
                z: 0.5 + Math.random() * 1.5 * sizeVariation
            };
            
            // Random rotation - align somewhat with the lake edge
            const edgeAlignment = 0.7; // 0 = random, 1 = perfectly aligned with edge
            const randomRotation = Math.random() * Math.PI * 2;
            const edgeRotation = candidate.angle + Math.PI/2; // Perpendicular to edge
            const rotation = edgeRotation * edgeAlignment + randomRotation * (1 - edgeAlignment);
            
            // Create rock
            const newRock = {
                position: candidate.position,
                size: size,
                rotation: rotation
            };
            
            // Check for collision with existing rocks
            if (!this.checkCollision(newRock)) {
                this.rocks.push(newRock);
                rocksPlaced++;
            }
        }
        
        // Add some rock clusters near existing rocks
        const numClusters = Math.floor(this.numRocks / 20); // Fewer clusters
        
        for (let i = 0; i < numClusters; i++) {
            // Pick a random rock as the center of the cluster
            if (this.rocks.length === 0) break;
            
            const centerRockIndex = Math.floor(Math.random() * this.rocks.length);
            const centerRock = this.rocks[centerRockIndex];
            
            // Add 1-2 rocks around it
            const clusterSize = 1 + Math.floor(Math.random() * 2);
            
            for (let j = 0; j < clusterSize; j++) {
                // Try multiple positions to find one without collision
                for (let attempt = 0; attempt < 5; attempt++) {
                    // Position slightly closer to the lake than the center rock
                    const angle = Math.random() * Math.PI * 2;
                    const distance = 0.7 + Math.random() * 0.5;
                    
                    // Calculate vector from lake center to rock
                    const rockDx = centerRock.position[0] - this.lakePosition[0];
                    const rockDz = centerRock.position[2] - this.lakePosition[2];
                    const rockDist = Math.sqrt(rockDx * rockDx + rockDz * rockDz);
                    
                    // Unit vector from lake center to rock
                    const unitX = rockDx / rockDist;
                    const unitZ = rockDz / rockDist;
                    
                    // Position slightly closer to lake
                    const lakewardFactor = 0.9 + Math.random() * 0.2; // 0.9-1.1
                    
                    // Final position with some random offset
                    const x = centerRock.position[0] + Math.cos(angle) * distance - unitX * 0.3;
                    const z = centerRock.position[2] + Math.sin(angle) * distance - unitZ * 0.3;
                    
                    // Smaller size for cluster rocks
                    const sizeVariation = Math.random() * 0.4 + 0.3; // 0.3 to 0.7
                    const size = {
                        x: 0.3 + Math.random() * 0.8 * sizeVariation,
                        y: 0.2 + Math.random() * 0.4 * sizeVariation,
                        z: 0.3 + Math.random() * 0.8 * sizeVariation
                    };
                    
                    const rotation = Math.random() * Math.PI * 2;
                    
                    const newRock = {
                        position: [x, this.lakePosition[1], z],
                        size: size,
                        rotation: rotation
                    };
                    
                    if (!this.checkCollision(newRock)) {
                        this.rocks.push(newRock);
                        break; // Successfully added, move to next rock
                    }
                }
            }
        }
    }
    
    /**
     * Shuffle array in place (Fisher-Yates algorithm)
     * @param {Array} array - Array to shuffle
     */
    shuffleArray(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
        return array;
    }
    
    /**
     * Check if a rock collides with any existing rocks
     * @param {Object} newRock - Rock to check for collisions
     * @returns {boolean} - True if collision detected, false otherwise
     */
    checkCollision(newRock) {
        // Simple collision detection using distance between rock centers
        // and approximate rock sizes
        
        for (const existingRock of this.rocks) {
            const dx = newRock.position[0] - existingRock.position[0];
            const dz = newRock.position[2] - existingRock.position[2];
            const distance = Math.sqrt(dx * dx + dz * dz);
            
            // Calculate minimum distance needed between rocks
            // Using the larger dimension of each rock plus a small buffer
            const newRockSize = Math.max(newRock.size.x, newRock.size.z);
            const existingRockSize = Math.max(existingRock.size.x, existingRock.size.z);
            const minDistance = (newRockSize + existingRockSize) * 0.6; // 0.6 factor allows some overlap
            
            if (distance < minDistance) {
                return true; // Collision detected
            }
        }
        
        return false; // No collision
    }
    
    /**
     * Display all rocks
     */
    display() {
        // Apply rock material
        this.rockMaterial.apply();
        
        // Display each rock
        for (const rock of this.rocks) {
            this.scene.pushMatrix();
            
            // Position and rotate the rock
            this.scene.translate(rock.position[0], rock.position[1], rock.position[2]);
            this.scene.rotate(rock.rotation, 0, 1, 0);
            
            // Scale to rock size
            this.scene.scale(rock.size.x, rock.size.y, rock.size.z);
            
            // Display rock
            this.rockPrimitive.display();
            
            this.scene.popMatrix();
        }
    }
} 