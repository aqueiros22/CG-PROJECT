attribute vec3 aVertexPosition;
attribute vec3 aVertexNormal;
attribute vec2 aTextureCoord;

uniform mat4 uMVMatrix;
uniform mat4 uPMatrix;
uniform mat4 uNMatrix;
uniform float timeFactor;
uniform float scaleFactor; // Adiciona o scaleFactor como uniform

varying vec2 vTextureCoord;
uniform sampler2D uSampler2;

uniform float normScale;

void main() {
    vec3 offset = vec3(0.0, 0.0, 0.0);
    
    vTextureCoord = aTextureCoord;

    if (texture2D(uSampler2, vec2(0.0, 0.1) + vTextureCoord).b > 0.5)
        offset = aVertexNormal * normScale * 0.1 * sin(timeFactor);

    // Adiciona um novo offset no eixo X baseado em uma onda sinusoidal e no scaleFactor
    float xOffset = scaleFactor * 0.1 * sin(timeFactor);
    vec3 animatedPosition = aVertexPosition + offset + vec3(xOffset, 0.0, 0.0);

    gl_Position = uPMatrix * uMVMatrix * vec4(animatedPosition, 1.0);
}
