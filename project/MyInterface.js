import { CGFinterface, dat } from '../lib/CGF.js';

/**
* MyInterface
* @constructor
*/
export class MyInterface extends CGFinterface {
    constructor() {
        super();
    }

    init(application) {
        // call CGFinterface init
        super.init(application);

        // init GUI. For more information on the methods, check:
        // https://github.com/dataarts/dat.gui/blob/master/API.md
        this.gui = new dat.GUI();
        
    


        // Add camera controls
        const cameraFolder = this.gui.addFolder('Camera');
        cameraFolder.add(this.scene.camera, 'fov', 0.1, 3.0).name('Field of View');
        
        // Add forest controls
        const forestFolder = this.gui.addFolder('Forest');
        forestFolder.add(this.scene, 'regenerateForest').name('Regenerate Forest');
        
        // Add helicopter controls
        const heliFolder = this.gui.addFolder('Helicopter');
        heliFolder.add(this.scene.helicopter, 'rotationSpeed', 1, 20).name('Rotor Speed');
        heliFolder.add(this.scene.helicopter, 'speedFactor', 0.1, 3).name('Speed Factor');

        // Add bucket status indicator (read-only)
        this.bucketStatus = heliFolder.add(this.scene.helicopter, 'bucketFilled')
            .name('Bucket Filled')
            .listen() // This makes the control update automatically when the value changes
            .onChange(() => false); // Make it read-only by ignoring changes

        heliFolder.add(this, 'focusOnHelicopter').name('Focus Camera on Helicopter');
        heliFolder.open();
        
        // Add fire controls
        const fireFolder = this.gui.addFolder('Fire');
        fireFolder.add(this.scene.fire, 'intensity', 1, 10).name('Fire Intensity').onChange(() => {
            this.scene.fire.generateFlames();
        });
        fireFolder.add(this.scene.fire, 'isActive').name('Fire Active').listen();
        fireFolder.add({resetFire: () => {
            this.scene.fire.isActive = true;
            this.scene.fire.generateFlames();
        }}, 'resetFire').name('Reset Fire');

        this.initKeys();

        return true;
    }

    initKeys() {
        // create reference from the scene to the GUI
        this.scene.gui = this;

        // disable the processKeyboard function
        this.processKeyboard = function () { };

        // create a named array to store which keys are being pressed
        this.activeKeys = {};
    }

    processKeyDown(event) {
        // called when a key is pressed down
        // mark it as active in the array
        this.activeKeys[event.code] = true;
    };

    processKeyUp(event) {
        // called when a key is released, mark it as inactive in the array
        this.activeKeys[event.code] = false;
    };

    isKeyPressed(keyCode) {
        // returns true if a key is marked as pressed, false otherwise
        return this.activeKeys[keyCode] || false;
    }

    focusOnHelicopter() {
        // Position the camera to view the helicopter
        const heli = this.scene.helicopter;
        this.scene.camera.position = [
            heli.position[0] - 20 * Math.sin(heli.orientation),
            heli.position[1] + heli.altitude + 10,
            heli.position[2] - 20 * Math.cos(heli.orientation)
        ];
        this.scene.camera.target = [
            heli.position[0],
            heli.position[1] + heli.altitude,
            heli.position[2]
        ];
    }
}