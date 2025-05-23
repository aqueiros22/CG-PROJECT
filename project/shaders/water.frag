#ifdef GL_ES
precision highp float;
#endif

varying vec2 vTextureCoord;

uniform sampler2D uSampler;
uniform sampler2D uSamplerMap;
uniform float timeFactor;

void main() {
    // Get base water texture
    vec4 baseColor = texture2D(uSampler, vTextureCoord);

    // Get height map for depth shading
    vec4 heightMap = texture2D(uSamplerMap, vTextureCoord);
    
    // Simulate water depth colors
    vec3 shallowColor = vec3(0.04, 0.13, 0.18); // turquoise
    vec3 deepColor = vec3(0.01, 0.07, 0.13);    // dark blue
    
    // Mix depth color based on height
    vec3 waterColor = mix(deepColor, shallowColor, heightMap.b * 0.7 + 0.3);
    
    // Combine base texture with water depth color
    vec3 finalColor = mix(baseColor.rgb, waterColor, 0.5);
    
    gl_FragColor = vec4(finalColor, 1.0);
}
