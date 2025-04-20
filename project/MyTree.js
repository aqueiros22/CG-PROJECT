import { CGFobject, CGFappearance } from '../lib/CGF.js';
import { MyCylinder } from './MyCylinder.js';
import { MyPyramid } from './MyPyramid.js';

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
 */
export class MyTree extends CGFobject {
    constructor(scene, trunkRadius = 0.2, treeHeight = 5, crownColor = [0.133, 0.545, 0.133], 
                inclination = 0, inclinationAxis = 'x', leafTexture = null, trunkTexture = null) {
        super(scene);
        
        // Store parameters
        this.trunkRadius = trunkRadius;
        this.treeHeight = treeHeight;
        this.crownColor = crownColor;
        this.inclination = inclination * Math.PI / 180; // Convert to radians
        this.inclinationAxis = inclinationAxis.toLowerCase();
        this.leafTexture = leafTexture;
        this.trunkTexture = trunkTexture;
        
        // Calculate derived parameters
        this.trunkHeight = this.treeHeight * 0.25; // Trunk is 25% of tree height
        this.crownHeight = this.treeHeight * 0.75; // Crown is 75% of tree height
        
        // Number of pyramid layers - more layers for taller trees
        this.numLayers = Math.max(3, Math.min(6, Math.floor(this.treeHeight / 1.2)));
        
        // Create primitive objects
        this.initMaterials();
        this.createPrimitives();
    }
    
    /**
     * Initialize materials for trunk and crown
     */
    initMaterials() {
        // Trunk material (brighter brown)
        this.trunkMaterial = new CGFappearance(this.scene);
        this.trunkMaterial.setAmbient(0.5, 0.3, 0.1, 1.0); // Brighter ambient color
        this.trunkMaterial.setDiffuse(0.7, 0.4, 0.2, 1.0); // Brighter diffuse color
        this.trunkMaterial.setSpecular(0.1, 0.1, 0.1, 1.0);
        this.trunkMaterial.setShininess(5.0);
        
        // If a trunk texture was provided, apply it to the trunk material
        if (this.trunkTexture) {
            this.trunkMaterial.setTexture(this.trunkTexture);
            this.trunkMaterial.setTextureWrap('REPEAT', 'REPEAT');
        }
        
        // Crown material (green, using the provided color)
        this.crownMaterial = new CGFappearance(this.scene);
        this.crownMaterial.setAmbient(this.crownColor[0] * 0.4, this.crownColor[1] * 0.4, this.crownColor[2] * 0.4, 1.0);
        this.crownMaterial.setDiffuse(this.crownColor[0], this.crownColor[1], this.crownColor[2], 1.0);
        this.crownMaterial.setSpecular(0.05, 0.05, 0.05, 1.0);
        this.crownMaterial.setShininess(3.0);
        
        // If a leaf texture was provided, apply it to the crown material
        if (this.leafTexture) {
            this.crownMaterial.setTexture(this.leafTexture);
            this.crownMaterial.setTextureWrap('CLAMP_TO_EDGE', 'CLAMP_TO_EDGE');
        }
    }
    
    /**
     * Create the primitive objects for the tree
     */
    createPrimitives() {
        // Create trunk (cylinder with top radius smaller than bottom)
        this.trunk = new MyCylinder(this.scene, 8, 1, true);
        
        // Create crown (multiple pyramids with 6 sides)
        this.pyramid = new MyPyramid(this.scene, 6, 1);
    }
    
    /**
     * Display the tree
     */
    display() {
        this.scene.pushMatrix();
        
        // Apply inclination
        if (this.inclinationAxis === 'x') {
            this.scene.rotate(this.inclination, 1, 0, 0);
        } else {
            this.scene.rotate(this.inclination, 0, 0, 1);
        }
        
        // Draw trunk
        this.scene.pushMatrix();
        this.scene.scale(this.trunkRadius, this.trunkHeight, this.trunkRadius);
        this.trunkMaterial.apply();
        this.trunk.display();
        this.scene.popMatrix();
        
        // Draw crown (multiple pyramids)
        this.crownMaterial.apply();
        
        // Calculate the height of each pyramid
        const pyramidHeight = this.crownHeight / (this.numLayers * 0.5 + 0.5);
        let currentRadius = this.trunkRadius * 4.5; // Start with a wider radius for the base
        
        // Position for the first pyramid
        let y = this.trunkHeight;
        
        for (let i = 0; i < this.numLayers; i++) {
            const scale = (this.numLayers - i) / this.numLayers; // Smaller pyramids at the top
            
            this.scene.pushMatrix();
            this.scene.translate(0, y, 0);
            // Make pyramids wider and shorter
            this.scene.scale(currentRadius * scale, pyramidHeight, currentRadius * scale);
            this.pyramid.display();
            this.scene.popMatrix();
            
            // Move up by 50% of the pyramid height for the next pyramid (50% overlap)
            y += pyramidHeight * 0.5;
            
            // Decrease radius for higher layers
            currentRadius *= 0.85;
        }
        
        this.scene.popMatrix();
    }
} 