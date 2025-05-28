import { CGFobject } from '../lib/CGF.js';
import { MyTree } from './MyTree.js';

/**
 * MyForest - Creates a forest of trees arranged in a grid with varied leaf textures
 * @constructor
 * @param {CGFscene} scene - Reference to MyScene object
 * @param {number} rows - Number of rows in the forest grid
 * @param {number} cols - Number of columns in the forest grid
 * @param {number} width - Total width of the forest area
 * @param {number} depth - Total depth of the forest area
 * @param {array} leafTextures - Array of CGFtexture objects for the tree leaves (NEW)
 * @param {CGFtexture} trunkTexture - Texture for the tree trunks
 */
export class MyForest extends CGFobject {
    constructor(scene, rows = 4, cols = 5, width = 30, depth = 30,
                leafTextures = [], trunkTexture = null) { // Updated parameter
        super(scene);
        this.rows = rows;
        this.cols = cols;
        this.width = width;
        this.depth = depth;
        this.leafTextures = leafTextures; // Store the array of textures
        this.trunkTexture = trunkTexture;

        // Create the trees
        this.createTrees();
    }

    /**
     * Create trees with random parameters and varied colors and textures
     */
    createTrees() {
        this.trees = [];

        const cellWidth = this.width / this.cols;
        const cellDepth = this.depth / this.rows;

        for (let row = 0; row < this.rows; row++) {
            for (let col = 0; col < this.cols; col++) {
                // Calculate base position (center of the cell)
                const baseX = (col + 0.5) * cellWidth - this.width / 2;
                const baseZ = (row + 0.5) * cellDepth - this.depth / 2;

                // Add random offset within the cell (±30% of cell size)
                const offsetX = (Math.random() - 0.5) * 0.6 * cellWidth;
                const offsetZ = (Math.random() - 0.5) * 0.6 * cellDepth;

                // Random tree parameters
                const trunkRadius = 0.50 + Math.random() * 0.15; // 0.15 to 0.3
                
                // Increased tree height range - make trees taller
                const treeHeight = 6 + Math.random() * 10; // 5.5 to 10 (previously 3.5 to 7)
                
                // Generate varied leaf colors: green, yellow, and orange
                let leafR, leafG, leafB;
                const colorType = Math.random();
                
                if (colorType < 0.4) {
                    // Green trees (40% chance)
                    leafR = 0.1 + Math.random() * 0.3;   // Low red for green
                    leafG = 0.4 + Math.random() * 0.5;   // High green
                    leafB = 0.1 + Math.random() * 0.2;   // Low blue for green
                } else if (colorType < 0.7) {
                    // Yellow trees (30% chance)
                    leafR = 0.6 + Math.random() * 0.4;   // High red for yellow
                    leafG = 0.6 + Math.random() * 0.4;   // High green for yellow
                    leafB = 0.0 + Math.random() * 0.2;   // Low blue for yellow
                } else {
                    // Orange trees (30% chance)
                    leafR = 0.7 + Math.random() * 0.3;   // Very high red for orange
                    leafG = 0.3 + Math.random() * 0.4;   // Medium green for orange
                    leafB = 0.0 + Math.random() * 0.1;   // Very low blue for orange
                }
                
                const leafColor = [leafR, leafG, leafB];

                // Random trunk color (shades of brown with some gray)
                const trunkR = 0.3 + Math.random() * 0.3;  // Medium to dark brown
                const trunkG = trunkR / 1.5 + Math.random() * 0.1; // Slightly greenish-brown
                const trunkB = trunkR / 2 + Math.random() * 0.1;  // Darker brown/grayish
                const trunkColor = [trunkR, trunkG, trunkB];

                // Random inclination (0 to 10 degrees)
                const inclination = Math.random() * 6;

                // Random inclination axis (x or z)
                const inclinationAxis = Math.random() < 0.5 ? 'x' : 'z';

                // Select a random leaf texture from the array
                const randomLeafTexture = this.leafTextures[Math.floor(Math.random() * this.leafTextures.length)];

                // Create the tree
                const tree = {
                    position: [baseX + offsetX, 0, baseZ + offsetZ],
                    tree: new MyTree(
                        this.scene,
                        trunkRadius,
                        treeHeight,
                        leafColor,
                        inclination,
                        inclinationAxis,
                        randomLeafTexture,
                        this.trunkTexture,
                        trunkColor
                    )
                };

                this.trees.push(tree);
            }
        }
    }

    /**
     * Display the forest
     */
    display() {
        for (const tree of this.trees) {
            this.scene.pushMatrix();
            this.scene.translate(tree.position[0], tree.position[1], tree.position[2]);
            tree.tree.display();
            this.scene.popMatrix();
        }
    }
}