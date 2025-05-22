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
    vec3 shallowColor = vec3(0.04, 0.13, 0.18); // Dark turquoise for shallow areas
    vec3 deepColor = vec3(0.01, 0.07, 0.13);    // Very dark blue for deeper areas
    
    // Mix between shallow and deep based on height map
    vec3 waterColor = mix(deepColor, shallowColor, heightMap.b * 0.7 + 0.3);
    
    color.rgb = mix(waterColor, color.rgb, 0.5); // or just: color.rgb = waterColor;

    gl_FragColor = color;
} 