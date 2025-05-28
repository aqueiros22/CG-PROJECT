import { CGFobject, CGFappearance, CGFtexture } from '../lib/CGF.js';
import { MyCylinder } from './MyCylinder.js';
import { MyPyramid } from './MyPyramid.js';
import { MyQuad } from './MyQuad.js';  // Import MyQuad for the shadow

/**
 * MyTree - A parametric tree model with a trunk and crown
 * @constructor
 * @param {CGFscene} scene - Reference to MyScene object
 * @param {number} trunkRadius - Radius of the trunk base
 * @param {number} treeHeight - Total height of the tree
 * @param {Array} crownColor - RGB color array for the crown [r, g, b]
 * @param {number} inclination - Inclination angle in degrees (0 = vertical)
 * @param {string} inclinationAxis - Axis of inclination ('x' or 'z')
 * @param {CGFtexture} leafTexture - Texture for the leaves
 * @param {CGFtexture} trunkTexture - Texture for the trunk
 * @param {Array} trunkColor - RGB color array for the trunk [r, g, b] (optional)
 */
export class MyTree extends CGFobject {
    constructor(scene, trunkRadius = 0.2, treeHeight = 5, crownColor = [0.133, 0.545, 0.133], 
                inclination = 0, inclinationAxis = 'x', leafTexture = null, trunkTexture = null, trunkColor = null) {
        super(scene);
        
        // Store parameters
        this.trunkRadius = trunkRadius;
        this.treeHeight = treeHeight;
        this.crownColor = crownColor;
        this.trunkColor = trunkColor || [0.4, 0.25, 0.15]; // Default brown if not provided
        this.inclination = inclination * Math.PI / 180; // Convert to radians
        this.inclinationAxis = inclinationAxis.toLowerCase();
        this.leafTexture = leafTexture;
        this.trunkTexture = trunkTexture;
        
        // Calculate derived parameters
        this.trunkHeight = this.treeHeight * 0.25; // Trunk is 25% of tree height
        this.crownHeight = this.treeHeight * 0.75; // Crown is 75% of tree height
        
        // Number of pyramid layers - more layers for taller trees
        this.numLayers = Math.max(3, Math.min(6, Math.floor(this.treeHeight / 1.2)));
        
        // Create shadow texture
        this.shadowTexture = new CGFtexture(this.scene, 'textures/shadow.png');
        
        // Create primitive objects
        this.initMaterials();
        this.createPrimitives();
    }
    
    /**
     * Initialize materials for trunk and crown
     */
    initMaterials() {
        // Trunk material using provided color
        this.trunkMaterial = new CGFappearance(this.scene);
        
        // Use the provided trunk color with enhanced lighting
        this.trunkMaterial.setAmbient(
            this.trunkColor[0] * 0.6, 
            this.trunkColor[1] * 0.6, 
            this.trunkColor[2] * 0.6, 
            1.0
        );
        
        this.trunkMaterial.setDiffuse(
            this.trunkColor[0] * 1.2, 
            this.trunkColor[1] * 1.2, 
            this.trunkColor[2] * 1.2, 
            1.0
        );
        
        // Add a slight specular highlight
        this.trunkMaterial.setSpecular(0.2, 0.1, 0.05, 1.0);
        
        // Lower shininess for a more natural wood look
        this.trunkMaterial.setShininess(5.0);
        
        // Apply trunk texture if provided
        if (this.trunkTexture) {
            this.trunkMaterial.setTexture(this.trunkTexture);
            this.trunkMaterial.setTextureWrap('REPEAT', 'REPEAT');
        }
        
        // Crown material using the provided color with enhanced brightness for yellow/orange
        this.crownMaterial = new CGFappearance(this.scene);
        
        // Increase ambient for brighter colors (especially important for yellow/orange)
        const ambientMultiplier = 0.5;
        this.crownMaterial.setAmbient(
            this.crownColor[0] * ambientMultiplier, 
            this.crownColor[1] * ambientMultiplier, 
            this.crownColor[2] * ambientMultiplier, 
            1.0
        );
        
        // Enhance diffuse for better color visibility
        const diffuseMultiplier = 1.1;
        this.crownMaterial.setDiffuse(
            Math.min(1.0, this.crownColor[0] * diffuseMultiplier), 
            Math.min(1.0, this.crownColor[1] * diffuseMultiplier), 
            Math.min(1.0, this.crownColor[2] * diffuseMultiplier), 
            1.0
        );
        
        // Subtle specular for natural look
        this.crownMaterial.setSpecular(0.1, 0.1, 0.1, 1.0);
        this.crownMaterial.setShininess(8.0);
        
        // If a leaf texture was provided, apply it to the crown material
        if (this.leafTexture) {
            this.crownMaterial.setTexture(this.leafTexture);
            this.crownMaterial.setTextureWrap('CLAMP_TO_EDGE', 'CLAMP_TO_EDGE');
        }
        
        // Shadow material
        this.shadowMaterial = new CGFappearance(this.scene);
        this.shadowMaterial.setAmbient(0, 0, 0, 1);  // Black with moderate alpha
        this.shadowMaterial.setDiffuse(0.0, 0.0, 0.0, 1);  // Black with moderate alpha
        this.shadowMaterial.setSpecular(0.0, 0.0, 0.0, 1); // No specular
        this.shadowMaterial.setShininess(0.0);               // No shininess
        this.shadowMaterial.setTexture(this.shadowTexture);
        this.shadowMaterial.setTextureWrap('CLAMP_TO_EDGE', 'CLAMP_TO_EDGE');
    }
    
    /**
     * Create the primitive objects for the tree
     */
    createPrimitives() {
        // Create trunk (cylinder with top radius smaller than bottom)
        this.trunk = new MyCylinder(this.scene, 8, 1, true);
        
        // Create all possible pyramid shapes (8-12 sides)
        this.allPyramids = [];
        for (let sides = 8; sides <= 12; sides++) {
            this.allPyramids.push(new MyPyramid(this.scene, sides, 1));
        }
        
        // Randomly select which pyramid shapes this specific tree will use
        // Each tree can use 1-3 different pyramid shapes
        const numPyramidTypes = 1 + Math.floor(Math.random() * 3); // 1 to 3 types
        this.pyramids = [];
        
        // Select random pyramid types for this tree
        for (let i = 0; i < numPyramidTypes; i++) {
            const randomIndex = Math.floor(Math.random() * this.allPyramids.length);
            this.pyramids.push(this.allPyramids[randomIndex]);
        }
        
        // Pre-select which pyramid to use for each layer
        this.layerPyramids = [];
        for (let i = 0; i < this.numLayers; i++) {
            const randomPyramidIndex = Math.floor(Math.random() * this.pyramids.length);
            this.layerPyramids.push(randomPyramidIndex);
        }
        
        // Create shadow (quad for the ground shadow)
        this.shadow = new MyQuad(this.scene);
    }
    
    /**
     * Display the tree
     */
    display() {
        // First, display the shadow on the ground
        this.displayShadow();
        
        this.scene.pushMatrix();
        
        // Apply inclination
        if (this.inclinationAxis === 'x') {
            this.scene.rotate(this.inclination, 1, 0, 0);
        } else {
            this.scene.rotate(this.inclination, 0, 0, 1);
        }
        
        // Draw trunk
        this.displayTrunk();
        
        // Draw crown (multiple pyramids)
        this.crownMaterial.apply();
        
        // Calculate the height of each pyramid
        const pyramidHeight = this.crownHeight / (this.numLayers * 0.5 + 0.5);
        let currentRadius = this.trunkRadius * 4.5; // Start with a wider radius for the base
        
        // Position for the first pyramid
        let y = this.trunkHeight;
        
        for (let i = 0; i < this.numLayers; i++) {
            const scale = (this.numLayers - i) / this.numLayers; // Smaller pyramids at the top
            
            // Use the pre-selected pyramid for this layer
            const pyramid = this.pyramids[this.layerPyramids[i]];
            
            this.scene.pushMatrix();
            this.scene.translate(0, y, 0);
            // Make pyramids wider and shorter
            this.scene.scale(currentRadius * scale, pyramidHeight, currentRadius * scale);
            pyramid.display();
            this.scene.popMatrix();
            
            // Move up by 50% of the pyramid height for the next pyramid (50% overlap)
            y += pyramidHeight * 0.5;
            
            // Decrease radius for higher layers
            currentRadius *= 0.85;
        }
        
        this.scene.popMatrix();
    }
    
    displayTrunk() {
        this.trunkMaterial.apply();
        
        this.scene.pushMatrix();
        
        // Apply inclination if specified
        if (this.inclination > 0) {
            if (this.inclinationAxis === 'x') {
                this.scene.rotate(this.inclination * Math.PI / 180, 1, 0, 0);
            } else {
                this.scene.rotate(this.inclination * Math.PI / 180, 0, 0, 1);
            }
        }
        
        // Scale to the desired radius and height
        this.scene.scale(this.trunkRadius, this.trunkHeight, this.trunkRadius);
        
        // If we have a texture, set texture wrapping
        if (this.trunkTexture) {
            // Set texture wrapping to repeat
            this.trunkMaterial.setTextureWrap('REPEAT', 'REPEAT');
        }
        
        // Display the trunk
        this.trunk.display();
        
        this.scene.popMatrix();
    }
    
    /**
     * Display the tree shadow on the ground
     */
    displayShadow() {        
        this.scene.pushMatrix();
        
        // Position shadow on the ground (y = 0.01 to avoid z-fighting)
        this.scene.translate(0.5, 0.01, -0.5);
        
        // Rotate to lie flat on the ground
        this.scene.rotate(-Math.PI/2, 1, 0, 0);
        
        // Scale shadow based on tree size
        const shadowSize = this.trunkRadius * 8;
        this.scene.scale(shadowSize, shadowSize, 1);
        
        // Apply shadow material
        this.shadowMaterial.apply();
        
        // Display the shadow quad
        this.shadow.display();
        
        this.scene.popMatrix();

    }
} 