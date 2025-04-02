attribute vec3 aVertexPosition;
attribute vec3 aVertexNormal;
attribute vec2 aTextureCoord;

uniform mat4 uMVMatrix;
uniform mat4 uPMatrix;
uniform mat4 uNMatrix;
uniform float timeFactor;
uniform sampler2D uSampler2; // The waterMap texture

varying vec2 vTextureCoord;
varying vec2 vAnimatedTexCoord; // New varying for animated texture coordinates

void main() {
    // Calculate distance from origin (0,0)
    float distanceFromOrigin = length(aVertexPosition.xy);
    
    // Create a directional wave that propagates from (0,0) to (1,1)
    // by using the dot product of the position with the direction vector (1,1)
    float directionalFactor = dot(normalize(aVertexPosition.xy), normalize(vec2(1.0, 1.0)));
    
    // Create animated texture coordinates that change over time with directional flow
    vec2 animatedTexCoord = aTextureCoord + vec2(
        sin(timeFactor * 0.005 - distanceFromOrigin * 2.0) * 0.03 * directionalFactor, // Reduzi a velocidade do tempo
        cos(timeFactor * 0.005 - distanceFromOrigin * 2.0) * 0.03 * directionalFactor  // Reduzi a velocidade do tempo
    );
    
    // Sample the height map texture at the animated texture coordinate
    vec2 mapCoord = vec2(0.0, 0.1) + animatedTexCoord;
    vec4 heightMapColor = texture2D(uSampler2, mapCoord);
    
    // Use the red component of the height map as the height value
    float heightValue = heightMapColor.r;
    
    // Calculate wave height based on the height map and directional wave
    float waveHeight = heightValue * 0.05 + 
                      0.02 * sin(distanceFromOrigin * 4.0 - timeFactor * 0.5) * directionalFactor; // Reduzi a velocidade do tempo
    
    // Apply the height displacement along the normal vector
    vec3 wavePosition = aVertexPosition + aVertexNormal * waveHeight;
    
    gl_Position = uPMatrix * uMVMatrix * vec4(wavePosition, 1.0);
    
    // Pass both original and animated texture coordinates to fragment shader
    vTextureCoord = aTextureCoord;
    vAnimatedTexCoord = animatedTexCoord;
}