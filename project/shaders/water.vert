attribute vec3 aVertexPosition;
attribute vec3 aVertexNormal;
attribute vec2 aTextureCoord;

uniform mat4 uMVMatrix;
uniform mat4 uPMatrix;
uniform mat4 uNMatrix;

uniform float timeFactor;
uniform float distortionScale;

varying vec2 vTextureCoord;
uniform sampler2D uSamplerMap;

void main() {
    // Get height map value
    vec4 heightMap = texture2D(uSamplerMap, aTextureCoord);
    
    // Calculate wave height based on time and height map
    float waveHeight = heightMap.b * distortionScale * sin(timeFactor + aTextureCoord.x * 10.0 + aTextureCoord.y * 10.0);
    
    // Apply wave height to vertex position
    vec3 offset = aVertexNormal * waveHeight;
    vec3 newPosition = aVertexPosition + offset;

    // Compute animated texture coordinates for scrolling effect
    vec2 scroll = vec2(0.03 * sin(timeFactor * 0.3), 0.01 * cos(timeFactor * 0.3));
    vTextureCoord = aTextureCoord + scroll;
    
    // Final vertex position
    gl_Position = uPMatrix * uMVMatrix * vec4(newPosition, 1.0);
}
