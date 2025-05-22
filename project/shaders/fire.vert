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

    gl_Position = uPMatrix * uMVMatrix * vec4(scaledPosition, 1.0);
}