attribute vec3 aVertexPosition;
attribute vec3 aVertexNormal;
attribute vec2 aTextureCoord;

uniform mat4 uMVMatrix;
uniform mat4 uPMatrix;

varying vec4 vPosition; // Passa a posição transformada para o fragment shader

void main() {
    vPosition = uPMatrix * uMVMatrix * vec4(aVertexPosition, 1.0);
    gl_Position = vPosition;
}