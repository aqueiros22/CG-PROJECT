attribute vec3 aVertexPosition;
attribute vec2 aTextureCoord;

uniform mat4 uMVMatrix;
uniform mat4 uPMatrix;

// Uniforms para animar cada chama
uniform float uFlameHeight;
uniform float uFlameWidth;
uniform float uFlamePhase;
uniform float uFlameSpeed;
uniform float uTime;

varying vec2 vTexCoord;
varying vec3 vPosition;

void main() {
    vTexCoord = aTextureCoord;
    vPosition = aVertexPosition;

    // Animação da altura e largura da chama 
    float animHeight = uFlameHeight * (0.4 + 0.06 * sin(uTime * uFlameSpeed + uFlamePhase));
    float animWidth = uFlameWidth * (1.0 + 0.24 * cos(uTime * uFlameSpeed * 1.25 + uFlamePhase));

    // Aplica a escala animada à geometria
    vec3 scaledPosition = aVertexPosition;
    scaledPosition.x *= animWidth;
    scaledPosition.z *= animWidth;
    scaledPosition.y *= animHeight;
    
    // Deslocação dos vértices para criar o efeito de ondulação das chamas
    // A intensidade varia com a altura (mais forte no topo da chama)
    float vertexHeight = scaledPosition.y;
    float waveIntensity = vertexHeight * 0.2; // Mais intenso no topo
    
    // Diferentes frequências para cada direção para evitar movimentos simétricos
    float xOffset = waveIntensity * sin(uTime * 2.5 + uFlamePhase + scaledPosition.x * 3.0);
    float zOffset = waveIntensity * cos(uTime * 2.0 + uFlamePhase * 1.3 + scaledPosition.z * 2.5);
    
    // Adicionar um componente aleatório baseado na posição e fase
    float randomFactor = sin(scaledPosition.x * 10.0 + scaledPosition.z * 8.0 + uFlamePhase * 5.0);
    xOffset += waveIntensity * 0.15 * randomFactor * sin(uTime * 3.7 + uFlamePhase * 2.1);
    zOffset += waveIntensity * 0.15 * randomFactor * cos(uTime * 4.2 + uFlamePhase * 1.7);
    
    // Aplicar os deslocamentos aos vértices
    scaledPosition.x += xOffset;
    scaledPosition.z += zOffset;
    
    // Pequena ondulação vertical para simular a ascensão do calor
    scaledPosition.y += waveIntensity * 0.1 * sin(uTime * 3.0 + uFlamePhase + scaledPosition.x * 2.0 + scaledPosition.z * 2.0);

    gl_Position = uPMatrix * uMVMatrix * vec4(scaledPosition, 1.0);
}