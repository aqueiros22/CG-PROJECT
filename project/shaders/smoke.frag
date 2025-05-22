#ifdef GL_ES
precision highp float;
#endif

uniform sampler2D uSampler;
uniform float uAlpha;
varying vec2 vTexCoord;

void main() {
    vec4 texColor = texture2D(uSampler, vTexCoord);
    float dist = distance(vTexCoord, vec2(0.5, 0.5));
    // Gradiente mais suave e alpha mínimo no centro
    float radial = smoothstep(0.55, 0.15, dist);
    float alpha = max(texColor.a, 0.6) * radial * uAlpha;
    gl_FragColor = vec4(texColor.rgb, alpha);
}
