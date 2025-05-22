import { CGFobject, CGFappearance, CGFtexture } from '../lib/CGF.js';
import { MySphere } from './MyWaterSphere.js';

/**
 * MyWaterSplash - Efeito de splash ao encher o balde no lago
 * @constructor
 * @param {CGFscene} scene - Referência para a cena
 * @param {Array} position - Posição inicial do splash [x, y, z]
 * @param {number} duration - Duração da animação em ms
 */
export class MyWaterSplash extends CGFobject {
    constructor(scene, position = [0, 0, 0], duration = 900) {
        super(scene);
        this.position = position;
        this.duration = duration;
        this.isActive = false;
        this.dropPrimitive = new MySphere(this.scene, 8, 8);
        this.waterMaterial = new CGFappearance(this.scene);
        this.waterMaterial.setAmbient(0.2, 0.4, 0.8, 0.5);
        this.waterMaterial.setDiffuse(0.3, 0.6, 0.9, 0.5);
        this.waterMaterial.setSpecular(0.8, 0.8, 0.8, 0.5);
        this.waterMaterial.setShininess(50.0);
        this.waterTexture = new CGFtexture(this.scene, 'textures/water.jpg');
        this.waterMaterial.setTexture(this.waterTexture);
        this.startTime = 0;
        this.lastTime = 0;
        this.generateSplashDrops();
    }

    generateSplashDrops() {
        this.drops = [];
        const numDrops = 50;
        for (let i = 0; i < numDrops; i++) {
            const angle = (Math.PI * 2 * i) / numDrops + (Math.random() - 0.5) * 0.2;
            const radius = 0.5 + Math.random() * 0.7;
            
            const size = 0.35 + Math.random() * 0.13;
            const initialUp = 2.5 + Math.random() * 1.5;
            const spread = 2.5 + Math.random() * 1.5;
            const startDelay = Math.random() * 120;
            this.drops.push({
                position: [
                    this.position[0],
                    this.position[1],
                    this.position[2]
                ],
                size,
                initialUp,
                angle,
                radius,
                spread,
                startDelay,
                active: false,
                timeActive: 0
            });
        }
    }

    start(t, position) {
        this.position = position;
        this.startTime = t;
        this.isActive = true;
        for (const drop of this.drops) {
            drop.position = [this.position[0], this.position[1], this.position[2]];
            drop.active = false;
            drop.timeActive = 0;
        }
    }

    update(t) {
        if (!this.isActive) return;
        const elapsedTime = t - this.startTime;
        if (elapsedTime > this.duration) {
            this.isActive = false;
            return;
        }
        const deltaTime = t - (this.lastTime || t);
        this.lastTime = t;
        for (const drop of this.drops) {
            if (!drop.active && elapsedTime > drop.startDelay) {
                drop.active = true;
            }
            if (drop.active) {
                drop.timeActive += deltaTime;
                const gravity = 9.8;
                const timeInSeconds = drop.timeActive / 1000;
                // Splash: sobe e depois cai
                drop.position[1] = this.position[1] + (drop.initialUp * timeInSeconds) - (0.5 * gravity * timeInSeconds * timeInSeconds);
                drop.position[0] = this.position[0] + Math.cos(drop.angle) * drop.spread * timeInSeconds;
                drop.position[2] = this.position[2] + Math.sin(drop.angle) * drop.spread * timeInSeconds;
                if (drop.position[1] <= -13 || timeInSeconds > 0.9) {
                    drop.active = false;
                }
            }
        }
    }

    display() {
        if (!this.isActive) return;
        this.waterMaterial.apply();
        for (const drop of this.drops) {
            if (drop.active) {
                this.scene.pushMatrix();
                this.scene.translate(drop.position[0], drop.position[1], drop.position[2]);
                this.scene.scale(drop.size, drop.size, drop.size);
                this.dropPrimitive.display();
                this.scene.popMatrix();
            }
        }
    }
}
