import { CGFobject } from '../lib/CGF.js';
import { MyTree } from './MyTree.js';

/**
 * MyForest - Creates a forest of trees arranged in a grid
 * @constructor
 * @param {CGFscene} scene - Reference to MyScene object
 * @param {number} rows - Number of rows in the forest grid
 * @param {number} cols - Number of columns in the forest grid
 * @param {number} width - Total width of the forest area
 * @param {number} depth - Total depth of the forest area
 * @param {CGFtexture} leafTexture - Texture for the tree leaves
 * @param {CGFtexture} trunkTexture - Texture for the tree trunks
 */
export class MyForest extends CGFobject {
    constructor(scene, rows = 4, cols = 5, width = 30, depth = 30, 
                leafTexture = null, trunkTexture = null) {
        super(scene);
        this.rows = rows;
        this.cols = cols;
        this.width = width;
        this.depth = depth;
        this.leafTexture = leafTexture;
        this.trunkTexture = trunkTexture;
        
        // Create the trees
        this.createTrees();
    }
    
    /**
     * Create trees with random parameters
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
                const trunkRadius = 0.15 + Math.random() * 0.15; // 0.15 to 0.3
                const treeHeight = 3.5 + Math.random() * 3.5; // 3.5 to 7
                
                // Random green color (various shades of green, but more consistent)
                // Base green color - darker and more consistent with the reference image
                const r = 0.05 + Math.random() * 0.15; // 0.05 to 0.2
                const g = 0.35 + Math.random() * 0.25; // 0.35 to 0.6
                const b = 0.05 + Math.random() * 0.15; // 0.05 to 0.2
                
                // Random inclination (0 to 10 degrees - less than before)
                const inclination = Math.random() * 10;
                
                // Random inclination axis (x or z)
                const inclinationAxis = Math.random() < 0.5 ? 'x' : 'z';
                
                // Create the tree
                const tree = {
                    position: [baseX + offsetX, 0, baseZ + offsetZ],
                    tree: new MyTree(
                        this.scene,
                        trunkRadius,
                        treeHeight,
                        [r, g, b],
                        inclination,
                        inclinationAxis,
                        this.leafTexture,
                        this.trunkTexture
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