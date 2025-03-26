attribute vec3 aVertexPosition;
attribute vec3 aVertexNormal;
attribute vec2 aTextureCoord;

uniform mat4 uMVMatrix;
uniform mat4 uPMatrix;
uniform float uTime; // Uniform para o tempo de animação
uniform float uScaleFactor; // Uniform para o scale factor

varying vec2 vTextureCoord;

void main() {
    // Calcula o offset sinusoidal baseado no tempo e no scale factor
    float xOffset = sin(uTime) * uScaleFactor;

    // Aplica o offset à posição do vértice
    vec3 animatedPosition = aVertexPosition + vec3(xOffset, 0.0, 0.0);

    gl_Position = uPMatrix * uMVMatrix * vec4(animatedPosition, 1.0);

    vTextureCoord = aTextureCoord;
}