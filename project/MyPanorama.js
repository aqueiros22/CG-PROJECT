import { CGFobject, CGFappearance } from '../lib/CGF.js';
import { MySphere } from './MySphere.js';

/**
 * MyPanorama
 * @constructor
 * @param scene - Referência ao objeto MyScene
 * @param texture - Textura a ser aplicada ao panorama
 */
export class MyPanorama extends CGFobject {
    constructor(scene, texture) {
        super(scene);
        this.scene = scene;
        this.texture = texture;

        // Criar uma esfera completa
        this.sphere = new MySphere(this.scene, 32, 16);

        // Criar material com apenas componente emissivo
        this.material = new CGFappearance(this.scene);
        this.material.setAmbient(0, 0, 0, 1);
        this.material.setDiffuse(0, 0, 0, 1);
        this.material.setSpecular(0, 0, 0, 1);
        this.material.setEmission(1, 1, 1, 1);
        this.material.setTexture(this.texture);
        this.material.setTextureWrap('REPEAT', 'CLAMP_TO_EDGE');
    }

    /**
     * Displays the panorama fixo no centro do mundo.
     * A câmera se move dentro dele.
     */
    display() {
        this.scene.pushMatrix();

        // O panorama é sempre desenhado no centro do mundo (0, 0, 0)
        this.scene.translate(0, 0, 0);

        // Salvar a função de profundidade atual
        const depthFunc = this.scene.gl.getParameter(this.scene.gl.DEPTH_FUNC);

        // Definir a função de profundidade para ALWAYS para garantir que o panorama seja desenhado atrás de tudo
        this.scene.gl.depthFunc(this.scene.gl.ALWAYS);

        // Escalar para criar uma esfera grande (raio 200)
        this.scene.scale(200, 200, 200);

        // Inverter a esfera para torná-la visível por dentro
        this.scene.gl.frontFace(this.scene.gl.CW);

        // Aplicar material com a textura do panorama
        this.material.apply();

        // Desenhar a esfera
        this.sphere.display();

        // Restaurar a renderização normal
        this.scene.gl.frontFace(this.scene.gl.CCW);

        // Restaurar a função de profundidade original
        this.scene.gl.depthFunc(depthFunc);

        this.scene.popMatrix();
    }
}
