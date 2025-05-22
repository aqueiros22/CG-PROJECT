#ifdef GL_ES
precision highp float;
#endif

uniform sampler2D uSampler;
uniform float uTime;

varying vec2 vTexCoord;
varying vec3 vPosition;

void main() {
    
    float distortion = sin(vTexCoord.y * 10.0 + uTime * 2.0) * 0.03;
    float t = vTexCoord.y + distortion;

    vec4 texColor = texture2D(uSampler, vec2(vTexCoord.x, t));

    float intensity = smoothstep(0.0, 1.0, t);
    vec3 fireColor = mix(vec3(1.0, 1.0, 0.0), vec3(1.0, 0.2, 0.0), intensity); // amarelo para laranja
    fireColor = mix(fireColor, vec3(0.2, 0.0, 0.0), pow(intensity, 3.0)); // laranja para vermelho escuro


    vec3 finalColor = fireColor * texColor.rgb;

    // Transparência baseada na altura
    //float alpha = texColor.a * (1.0 - pow(1.0 - t, 2.0));
    
    gl_FragColor = vec4(finalColor, 1);
}