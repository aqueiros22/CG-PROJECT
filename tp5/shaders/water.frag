#ifdef GL_ES
precision highp float;
#endif

varying vec2 vTextureCoord;
varying vec2 vAnimatedTexCoord; // Receive the animated texture coordinates

uniform sampler2D uSampler;
uniform sampler2D uSampler2;
uniform float timeFactor;
uniform float scaleFactor; // Add scaleFactor uniform

void main() {
    // Define flow direction explicitly from (0,0) to (1,1)
    vec2 flowDirection = vec2(1.0, 1.0);
    
    // Calculate distance from origin (0,0)
    float distanceFromOrigin = length(vTextureCoord);
    
    // Create a time-based offset that moves along the diagonal
    // Use scaleFactor to control the speed of the flow
    float timeOffset = timeFactor * 0.01 * scaleFactor;
    
    // Calculate flow offset - stronger with distance from origin
    // Multiply by scaleFactor to adjust the flow speed
    vec2 flowOffset = flowDirection * (timeOffset + distanceFromOrigin * 0.1 * scaleFactor);
    
    // Apply the flow to texture coordinates
    // Adjust flow speed with scaleFactor
    vec2 flowingCoords = vTextureCoord - flowOffset * 0.1;
    
    // Get base water color using the flowing coordinates
    vec4 waterColor = texture2D(uSampler, flowingCoords);
    
    // Add a blue tint to make it look more like water
    waterColor.b = waterColor.b * 1.2;
    waterColor.r = waterColor.r * 0.8;
    waterColor.g = waterColor.g * 0.9;
    
    // Create distortion that follows the same flow pattern
    // Also affected by scaleFactor
    vec2 distortionCoords = vec2(0.0, 0.1) + vTextureCoord - flowOffset * 0.15;
    vec4 distortion = texture2D(uSampler2, distortionCoords);
    
    if (distortion.r > 0.6) {
        float highlightIntensity = 0.2 + 0.1 * sin(timeFactor * 0.2 * scaleFactor - distanceFromOrigin * 10.0);
        waterColor = mix(waterColor, vec4(0.8, 0.9, 1.0, 1.0), highlightIntensity);
    }
    
    gl_FragColor = waterColor;
} 