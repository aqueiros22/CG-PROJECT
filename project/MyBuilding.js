import { CGFobject, CGFappearance, CGFtexture, CGFshader } from '../lib/CGF.js';
import { MyQuad } from './MyQuad.js';
import { MyWindow } from './MyWindow.js';

/**
 * MyBuilding - Firefighter Building with three modules
 * @constructor
 * @param {CGFscene} scene - Reference to MyScene object
 * @param {number} width - Total width of the building
 * @param {number} floors - Number of floors in the lateral modules
 * @param {number} windowsPerFloor - Number of windows per floor
 * @param {CGFtexture} windowTexture - Texture for the windows
 * @param {CGFtexture} buildingTexture - Texture for the building
 * @param {CGFtexture} doorTexture - Texture for the door
 * @param {Array} color - RGB color of the building
 */
export class MyBuilding extends CGFobject {
    constructor(scene, width, floors, windowsPerFloor, windowTexture, buildingTexture, doorTexture, color) {
        super(scene);
        this.width = width;
        this.floors = floors;
        this.centralFloors = floors + 1; // Central module has one more floor
        this.windowsPerFloor = windowsPerFloor;
        this.windowTexture = windowTexture;
        this.buildingTexture = buildingTexture;
        this.doorTexture = doorTexture;
        this.color = color;
        
        // Create helipad textures
        this.helipadTexture = new CGFtexture(scene, 'textures/heliportpad2.jpg');
        this.helipadTextureUP = new CGFtexture(scene, 'textures/heliportpad2UP.png');
        this.helipadTextureDOWN = new CGFtexture(scene, 'textures/heliportpad2DOWN.png');
        
        // Initialize helipad transition properties
        this.currentTextureType = 'H'; // Pode ser 'H', 'UP', ou 'DOWN'
        this.targetTextureType = 'H';  // Textura para a qual estamos transicionando
        
        // Mapear tipos de textura para as texturas reais
        this.textureMap = {
            'H': this.helipadTexture,
            'UP': this.helipadTextureUP,
            'DOWN': this.helipadTextureDOWN
        };
        
        this.transitionProgress = 0.0;  // 0.0 = atual, 1.0 = alvo
        this.isTransitioning = false;
        this.transitionSpeed = 0.01;    // Velocidade ainda mais lenta para transições super suaves
        this.lastUpdateTime = 0;

        // Create helipad shader
        this.helipadShader = new CGFshader(scene.gl, 'shaders/helipad.vert', 'shaders/helipad.frag');
        this.helipadShader.setUniformsValues({
            uTexture1: 0, // Textura atual
            uTexture2: 1, // Textura alvo
            uMixFactor: 0.0
        });
        
        // Create sign texture
        this.signTexture = new CGFtexture(scene, 'textures/bombeiros.jpg');

        // Create materials
        this.buildingMaterial = new CGFappearance(scene);
        this.buildingMaterial.setAmbient(0.8, 0.8, 0.8, 1.0);
        this.buildingMaterial.setDiffuse(0.9, 0.9, 0.9, 1.0);
        this.buildingMaterial.setSpecular(0.2, 0.2, 0.2, 1.0);
        this.buildingMaterial.setShininess(10.0);
        this.buildingMaterial.setTexture(buildingTexture);
        this.buildingMaterial.setTextureWrap('REPEAT', 'REPEAT');

        this.doorMaterial = new CGFappearance(scene);
        this.doorMaterial.setAmbient(0.8, 0.8, 0.8, 1.0);
        this.doorMaterial.setDiffuse(0.9, 0.9, 0.9, 1.0);
        this.doorMaterial.setSpecular(0.2, 0.2, 0.2, 1.0);
        this.doorMaterial.setShininess(10.0);
        this.doorMaterial.setTexture(doorTexture);
        this.doorMaterial.setTextureWrap('REPEAT', 'REPEAT');

        this.signMaterial = new CGFappearance(scene);
        this.signMaterial.setTexture(this.signTexture);
        this.signMaterial.setTextureWrap('REPEAT', 'REPEAT');
        
        this.helipadMaterial = new CGFappearance(scene);
        this.helipadMaterial.setTexture(this.helipadTexture);
        this.helipadMaterial.setTextureWrap('REPEAT', 'REPEAT');

        // Create components
        this.quad = new MyQuad(scene);
        this.window = new MyWindow(scene, windowTexture);
        
        // Calculate dimensions
        this.centralWidth = width * 0.4;
        this.lateralWidth = width * 0.3;
        this.depth = this.centralWidth;
        this.lateralDepth = this.depth * 0.75;
        this.floorHeight = 1.0;
        this.buildingHeight = this.centralFloors * this.floorHeight;
        this.lateralHeight = this.floors * this.floorHeight;

        // Luzes dos cantos do heliporto
        this.helipadLightsActive = false;
        this.helipadLightMaterial = new CGFappearance(scene);
        this.helipadLightMaterial.setAmbient(0.1, 0.1, 0.1, 1.0);
        this.helipadLightMaterial.setDiffuse(0.2, 0.2, 0.2, 1.0);
        this.helipadLightMaterial.setSpecular(0.8, 0.8, 0.8, 1.0);
        this.helipadLightMaterial.setShininess(10.0);
        this.helipadLightMaterial.setEmission(0, 0, 0, 1.0); // Inicialmente sem emissão
        this.helipadLightPulseColor = [1.0, 0.8, 0.2, 1.0]; // Amarelo quente
        this.helipadLightRadius = 0.15;
        this.helipadLightHeight = 0.12;
        this.helipadLightQuad = new MyQuad(scene);
        
        console.log("MyBuilding initialized with shader system");
    }

    // Método para iniciar uma transição para um novo tipo de textura
    setHelipadTexture(type) {
        // Verificar se o tipo é válido ('H', 'UP', ou 'DOWN')
        if (type !== 'H' && type !== 'UP' && type !== 'DOWN') {
            console.warn(`Invalid helipad texture type: ${type}`);
            return;
        }
        
        // Se a textura alvo é a mesma que a atual e não estamos em transição, não faz nada
        if (type === this.currentTextureType && !this.isTransitioning) {
            return;
        }
        
        // Define a textura alvo para a transição
        this.targetTextureType = type;
        
        // Inicia a transição
        this.isTransitioning = true;
        
        // Se estivermos voltando para a textura 'H', reiniciamos o progresso
        // Isso garante que sempre tenhamos uma transição completa
        this.transitionProgress = 0.0;
        
        console.log(`Starting transition from ${this.currentTextureType} to ${this.targetTextureType}`);
    }

    update(t) {
        // Calcular delta time para garantir transições suaves independentes de FPS
        if (this.lastUpdateTime === 0) {
            this.lastUpdateTime = t;
            return;
        }
        
        const deltaTime = t - this.lastUpdateTime;
        this.lastUpdateTime = t;
        
        // Atualizar a transição de textura do helipad se estiver ativa
        if (this.isTransitioning) {
            // Avançar o progresso da transição com base no tempo
            this.transitionProgress += this.transitionSpeed * (deltaTime / 16.67); // Normalizar para 60 FPS
            
            // Limitar o progresso entre 0 e 1
            this.transitionProgress = Math.min(1.0, Math.max(0.0, this.transitionProgress));
            
            // Atualizar o fator de mistura no shader
            this.helipadShader.setUniformsValues({
                uMixFactor: this.transitionProgress
            });
            
            // Verificar se a transição está completa
            if (this.transitionProgress >= 1.0) {
                // Transição completa, a textura alvo agora é a atual
                this.currentTextureType = this.targetTextureType;
                this.isTransitioning = false;
                this.transitionProgress = 0.0;
                
                console.log(`Transition complete, current texture is now ${this.currentTextureType}`);
                
                // Resetar o shader para o estado normal
                this.helipadShader.setUniformsValues({
                    uMixFactor: 0.0
                });
            }
        }
    }

    setHelipadLightsActive(active) {
        this.helipadLightsActive = active;
    }

    display() {
        // Update before display to ensure transitions are processed
        if (this.scene && typeof this.scene.lastTime === 'number') {
            this.update(this.scene.lastTime);
        }

        // Display central module
        this.displayCentralModule();
        
        // Display left lateral module
        this.displayLeftModule();
        
        // Display right lateral module
        this.displayRightModule();
    }
    
    displayCentralModule() {
        const halfWidth = this.centralWidth / 2;
        const halfDepth = this.depth / 2;
        
        // Front face
        this.scene.pushMatrix();
        this.scene.translate(0, this.buildingHeight/2, halfDepth);
        this.scene.scale(this.centralWidth, this.buildingHeight, 1);
        this.buildingMaterial.apply();
        this.quad.display();
        this.scene.popMatrix();
        
        // Back face
        this.scene.pushMatrix();
        this.scene.translate(0, this.buildingHeight/2, -halfDepth);
        this.scene.rotate(Math.PI, 0, 1, 0);
        this.scene.scale(this.centralWidth, this.buildingHeight, 1);
        this.buildingMaterial.apply();
        this.quad.display();
        this.scene.popMatrix();
        
        // Left face
        this.scene.pushMatrix();
        this.scene.translate(-halfWidth, this.buildingHeight/2, 0);
        this.scene.rotate(-Math.PI/2, 0, 1, 0);
        this.scene.scale(this.depth, this.buildingHeight, 1);
        this.buildingMaterial.apply();
        this.quad.display();
        this.scene.popMatrix();
        
        // Right face
        this.scene.pushMatrix();
        this.scene.translate(halfWidth, this.buildingHeight/2, 0);
        this.scene.rotate(Math.PI/2, 0, 1, 0);
        this.scene.scale(this.depth, this.buildingHeight, 1);
        this.buildingMaterial.apply();
        this.quad.display();
        this.scene.popMatrix();
        
        // Top face 
        this.scene.pushMatrix();
        this.scene.translate(0, this.buildingHeight, 0);
        this.scene.rotate(-Math.PI/2, 1, 0, 0);
        this.scene.scale(this.centralWidth, this.depth, 1);
        this.buildingMaterial.apply();
        this.quad.display();
        this.scene.popMatrix();

        // Top face helipad - Using shader for texture transition
        this.scene.pushMatrix();
        this.scene.translate(0, (this.buildingHeight + 0.01), 0);
        this.scene.rotate(-Math.PI/2, 1, 0, 0);
        this.scene.scale(this.centralWidth / 2, this.depth / 2, 1);
        
        // Ativar o shader e vincular as texturas
        this.scene.setActiveShader(this.helipadShader);
        
        // Determinar quais texturas usar com base no estado de transição
        let texture1, texture2;
        
        if (this.isTransitioning) {
            // Durante a transição, usamos a textura atual e a alvo
            texture1 = this.textureMap[this.currentTextureType];
            texture2 = this.textureMap[this.targetTextureType];
        } else {
            // Sem transição, usamos a mesma textura para ambos os samplers
            texture1 = this.textureMap[this.currentTextureType];
            texture2 = texture1;
        }
        
        // Vincular as texturas às unidades de textura
        texture1.bind(0);
        texture2.bind(1);
        
        // Desenhar o helipad
        this.quad.display();
        
        // Restaurar o shader padrão
        this.scene.setActiveShader(this.scene.defaultShader);
        
        this.scene.popMatrix();

        // Luzes dos cantos do heliporto (apenas levantar/aterrar)
        if (this.helipadLightsActive) {
            const y = this.buildingHeight + 0.13;
            const hw = this.centralWidth / 4; // metade do heliporto
            const hd = this.depth / 4;
            const r = this.helipadLightRadius;
            const h = this.helipadLightHeight;
            // Cantos do heliporto
            const corners = [
                [ hw - r, y,  hd - r],
                [-hw + r, y,  hd - r],
                [ hw - r, y, -hd + r],
                [-hw + r, y, -hd + r],
            ];
            let emission = [0,0,0,1];
            if (this.scene && typeof this.scene.lastTime === 'number') {
                const t = this.scene.lastTime / 400.0;
                const pulse = 0.5 + 0.5 * Math.sin(t * 2 * Math.PI); // 0..1
                emission = [
                    this.helipadLightPulseColor[0] * pulse,
                    this.helipadLightPulseColor[1] * pulse,
                    this.helipadLightPulseColor[2] * pulse,
                    1.0
                ];
            }
            this.helipadLightMaterial.setEmission(...emission);
            for (const [x, y, z] of corners) {
                this.scene.pushMatrix();
                this.scene.translate(x, y, z);
                this.scene.scale(r, h, r);
                this.helipadLightMaterial.apply();
                this.helipadLightQuad.display();
                this.scene.popMatrix();
            }
        }
        
        // Display windows on central module (except ground floor)
        for (let floor = 2; floor <= this.centralFloors; floor++) {
            for (let i = 0; i < this.windowsPerFloor; i++) {
                const windowWidth = 0.8;
                const windowSpacing = (this.centralWidth - (windowWidth * this.windowsPerFloor)) / (this.windowsPerFloor + 1);
                const xOffset = -this.centralWidth/2 + windowSpacing + (i * (windowWidth + windowSpacing)) + windowWidth/2;
                const yOffset = floor * this.floorHeight - this.floorHeight/2;
                
                // Front windows
                this.scene.pushMatrix();
                this.scene.translate(xOffset, yOffset, halfDepth + 0.01);
                this.scene.scale(windowWidth, 0.8, 1);
                this.window.display();
                this.scene.popMatrix();
                
                // Back windows
                this.scene.pushMatrix();
                this.scene.translate(xOffset, yOffset, -halfDepth - 0.01);
                this.scene.rotate(Math.PI, 0, 1, 0);
                this.scene.scale(windowWidth, 0.8, 1);
                this.window.display();
                this.scene.popMatrix();
            }
        }
        
        // Display door on the central module
        this.scene.pushMatrix();
        this.scene.translate(0, this.floorHeight * 0.45, halfDepth + 0.02);
        this.scene.scale(1.95, 0.9, 0.6);
        this.doorMaterial.apply();
        this.quad.display();
        this.scene.popMatrix();
        
        // Display "BOMBEIROS" sign above the door
        this.scene.pushMatrix();
        this.scene.translate(0, this.floorHeight * 0.9, halfDepth + 0.025);
        this.scene.scale(2.0, 0.3, 1);
        this.signMaterial.apply();
        this.quad.display();
        this.scene.popMatrix();
    }
    
    displayLeftModule() {
        const centralHalfWidth = this.centralWidth / 2;
        const lateralHalfWidth = this.lateralWidth / 2;
        const lateralHalfDepth = this.lateralDepth / 2;
        const xPos = -centralHalfWidth - lateralHalfWidth;
        
        // Front face
        this.scene.pushMatrix();
        this.scene.translate(xPos, this.lateralHeight/2, lateralHalfDepth);
        this.scene.scale(this.lateralWidth, this.lateralHeight, 1);
        this.buildingMaterial.apply();
        this.quad.display();
        this.scene.popMatrix();
        
        // Back face
        this.scene.pushMatrix();
        this.scene.translate(xPos, this.lateralHeight/2, -lateralHalfDepth);
        this.scene.rotate(Math.PI, 0, 1, 0);
        this.scene.scale(this.lateralWidth, this.lateralHeight, 1);
        this.buildingMaterial.apply();
        this.quad.display();
        this.scene.popMatrix();
        
        // Left face
        this.scene.pushMatrix();
        this.scene.translate(xPos - lateralHalfWidth, this.lateralHeight/2, 0);
        this.scene.rotate(-Math.PI/2, 0, 1, 0);
        this.scene.scale(this.lateralDepth, this.lateralHeight, 1);
        this.buildingMaterial.apply();
        this.quad.display();
        this.scene.popMatrix();
        
        // Top face (roof)
        this.scene.pushMatrix();
        this.scene.translate(xPos, this.lateralHeight, 0);
        this.scene.rotate(-Math.PI/2, 1, 0, 0);
        this.scene.scale(this.lateralWidth, this.lateralDepth, 1);
        this.buildingMaterial.apply();
        this.quad.display();
        this.scene.popMatrix();
        
        // Display windows on left module
        for (let floor = 0; floor < this.floors; floor++) {
            for (let i = 0; i < this.windowsPerFloor - 1; i++) {
                const windowWidth = 0.7;
                const windowSpacing = (this.lateralWidth - (windowWidth * (this.windowsPerFloor - 1))) / this.windowsPerFloor;
                const xOffset = xPos - this.lateralWidth/2 + windowSpacing + (i * (windowWidth + windowSpacing)) + windowWidth/2;
                const yOffset = floor * this.floorHeight + this.floorHeight/2;
                
                // Front windows
                this.scene.pushMatrix();
                this.scene.translate(xOffset, yOffset, lateralHalfDepth + 0.01);
                this.scene.scale(windowWidth, 0.8, 1);
                this.window.display();
                this.scene.popMatrix();
                
                // Back windows
                this.scene.pushMatrix();
                this.scene.translate(xOffset, yOffset, -lateralHalfDepth - 0.01);
                this.scene.rotate(Math.PI, 0, 1, 0);
                this.scene.scale(windowWidth, 0.8, 1);
                this.window.display();
                this.scene.popMatrix();
            }
        }
    }
    
    displayRightModule() {
        const centralHalfWidth = this.centralWidth / 2;
        const lateralHalfWidth = this.lateralWidth / 2;
        const lateralHalfDepth = this.lateralDepth / 2;
        const xPos = centralHalfWidth + lateralHalfWidth;
        
        // Front face
        this.scene.pushMatrix();
        this.scene.translate(xPos, this.lateralHeight/2, lateralHalfDepth);
        this.scene.scale(this.lateralWidth, this.lateralHeight, 1);
        this.buildingMaterial.apply();
        this.quad.display();
        this.scene.popMatrix();
        
        // Back face
        this.scene.pushMatrix();
        this.scene.translate(xPos, this.lateralHeight/2, -lateralHalfDepth);
        this.scene.rotate(Math.PI, 0, 1, 0);
        this.scene.scale(this.lateralWidth, this.lateralHeight, 1);
        this.buildingMaterial.apply();
        this.quad.display();
        this.scene.popMatrix();
        
        // Right face
        this.scene.pushMatrix();
        this.scene.translate(xPos + lateralHalfWidth, this.lateralHeight/2, 0);
        this.scene.rotate(Math.PI/2, 0, 1, 0);
        this.scene.scale(this.lateralDepth, this.lateralHeight, 1);
        this.buildingMaterial.apply();
        this.quad.display();
        this.scene.popMatrix();
        
        // Top face (roof)
        this.scene.pushMatrix();
        this.scene.translate(xPos, this.lateralHeight, 0);
        this.scene.rotate(-Math.PI/2, 1, 0, 0);
        this.scene.scale(this.lateralWidth, this.lateralDepth, 1);
        this.buildingMaterial.apply();
        this.quad.display();
        this.scene.popMatrix();
        
        // Display windows on right module
        for (let floor = 0; floor < this.floors; floor++) {
            for (let i = 0; i < this.windowsPerFloor - 1; i++) {
                const windowWidth = 0.7;
                const windowSpacing = (this.lateralWidth - (windowWidth * (this.windowsPerFloor - 1))) / this.windowsPerFloor;
                const xOffset = xPos - this.lateralWidth/2 + windowSpacing + (i * (windowWidth + windowSpacing)) + windowWidth/2;
                const yOffset = floor * this.floorHeight + this.floorHeight/2;
                
                // Front windows
                this.scene.pushMatrix();
                this.scene.translate(xOffset, yOffset, lateralHalfDepth + 0.01);
                this.scene.scale(windowWidth, 0.8, 1);
                this.window.display();
                this.scene.popMatrix();
                
                // Back windows
                this.scene.pushMatrix();
                this.scene.translate(xOffset, yOffset, -lateralHalfDepth - 0.01);
                this.scene.rotate(Math.PI, 0, 1, 0);
                this.scene.scale(windowWidth, 0.8, 1);
                this.window.display();
                this.scene.popMatrix();
            }
        }
    }
}