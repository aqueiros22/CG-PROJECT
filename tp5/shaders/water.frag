#ifdef GL_ES
precision highp float;
#endif

varying vec2 vTextureCoord;
varying vec2 vAnimatedTexCoord; // Receive the animated texture coordinates

uniform sampler2D uSampler;
uniform sampler2D uSampler2;
uniform float timeFactor;

void main() {
    // Define flow direction explicitly from (0,0) to (1,1)
    vec2 flowDirection = vec2(1.0, 1.0);
    
    // Calculate distance from origin (0,0)
    float distanceFromOrigin = length(vTextureCoord);
    
    // Create a time-based offset that moves along the diagonal
    float timeOffset = timeFactor * 0.005; // Reduzi a velocidade do tempo
    
    // Calculate flow offset - stronger with distance from origin
    vec2 flowOffset = flowDirection * (timeOffset + distanceFromOrigin * 0.1);
    
    // Apply the flow to texture coordinates
    vec2 flowingCoords = vTextureCoord - flowOffset * 0.1;
    
    // Get base water color using the flowing coordinates
    vec4 waterColor = texture2D(uSampler, flowingCoords);
    
    // Add a blue tint to make it look more like water
    waterColor.b = waterColor.b * 1.2;
    waterColor.r = waterColor.r * 0.8;
    waterColor.g = waterColor.g * 0.9;
    
    // Create distortion that follows the same flow pattern
    vec2 distortionCoords = vec2(0.0, 0.1) + vTextureCoord - flowOffset * 0.15;
    vec4 distortion = texture2D(uSampler2, distortionCoords);
    
    if (distortion.r > 0.6) {
        float highlightIntensity = 0.2 + 0.1 * sin(timeFactor * 0.1 - distanceFromOrigin * 10.0); // Reduzi a velocidade do tempo
        waterColor = mix(waterColor, vec4(0.8, 0.9, 1.0, 1.0), highlightIntensity);
    }
    
    gl_FragColor = waterColor;
}