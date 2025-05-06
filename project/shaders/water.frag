#ifdef GL_ES
precision highp float;
#endif

varying vec2 vTextureCoord;

uniform sampler2D uSampler;
uniform sampler2D uSamplerMap;
uniform float timeFactor;

void main() {
    // Get base water color
    vec4 color = texture2D(uSampler, vTextureCoord);
    
    // Get height map for reflection effect
    vec4 heightMap = texture2D(uSamplerMap, vTextureCoord);
    
    // Create more realistic water color with depth variation
    vec3 shallowColor = vec3(0.1, 0.4, 0.6); // Turquoise for shallow areas
    vec3 deepColor = vec3(0.0, 0.2, 0.5);    // Deep blue for deeper areas
    
    // Mix between shallow and deep based on height map
    vec3 waterColor = mix(deepColor, shallowColor, heightMap.b * 0.7 + 0.3);
    
    // Add wave highlights based on height map and time
    float highlight1 = heightMap.b * 0.3 * (0.5 + 0.5 * sin(timeFactor * 3.0));
    float highlight2 = heightMap.r * 0.2 * (0.5 + 0.5 * sin(timeFactor * 2.0 + 1.5));
    
    // Combine highlights with different intensities
    float highlight = highlight1 + highlight2;
    
    // Add subtle sparkle effect
    float sparkle = pow(heightMap.g, 8.0) * 0.3 * (0.5 + 0.5 * sin(timeFactor * 10.0));
    highlight += sparkle;
    
    // Apply final color with highlights
    color.rgb = waterColor + vec3(highlight, highlight, highlight);
    
    gl_FragColor = color;
} 