#ifdef GL_ES
precision highp float;
#endif

uniform sampler2D uSampler;
uniform float uTime;

varying vec2 vTexCoord;
varying vec3 vPosition;

void main() {
    
    // Distorção mais intensa e variável na textura
    float distortion = sin(vTexCoord.y * 10.0 + uTime * 2.0) * 0.03 + 
                       cos(vTexCoord.x * 8.0 + uTime * 1.7) * 0.02;
    float t = vTexCoord.y + distortion;
    
    // Adicionar uma variação horizontal para mais dinamismo
    float xDistortion = sin(vTexCoord.y * 15.0 + uTime * 1.5) * 0.02;
    vec2 distortedCoord = vec2(vTexCoord.x + xDistortion, t);

    vec4 texColor = texture2D(uSampler, distortedCoord);

    // Melhorar a transição de cores com mais variações
    float intensity = smoothstep(0.0, 1.0, t);
    
    // Cor base amarela no centro/base da chama
    vec3 baseColor = vec3(1.0, 0.9, 0.3);
    
    // Transição para laranja
    vec3 midColor = vec3(1.0, 0.4, 0.0);
    
    // Extremidades em vermelho escuro/fumaça
    vec3 tipColor = vec3(0.5, 0.0, 0.0);
    
    float mixFactor1 = intensity * (0.8 + 0.2 * sin(uTime + vTexCoord.x * 5.0));
    float mixFactor2 = pow(intensity, 2.0) * (0.9 + 0.1 * cos(uTime * 1.2 + vTexCoord.y * 3.0));
    
    vec3 fireColor = mix(baseColor, midColor, mixFactor1);
    fireColor = mix(fireColor, tipColor, mixFactor2);

    fireColor += vec3(0.2, 0.1, 0.0) ;

    vec3 finalColor = fireColor * texColor.rgb;

   
    gl_FragColor = vec4(finalColor, 1);
}