#ifdef GL_ES
precision highp float;
#endif

varying vec2 vTextureCoord;
uniform sampler2D uSampler;

void main() {
    vec4 color = texture2D(uSampler, vTextureCoord);

    // Calcula o valor de luminância (L) com base nos componentes RGB
    float luminance = color.r * 0.299 + color.g * 0.587 + color.b * 0.114;

    // Define a cor final como tons de cinza
    gl_FragColor = vec4(luminance, luminance, luminance, color.a);
}