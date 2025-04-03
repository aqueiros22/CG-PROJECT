#ifdef GL_ES
precision highp float;
#endif

varying vec2 vTextureCoord;
varying vec2 vAnimatedTexCoord;

uniform sampler2D uSampler;  // Textura base da água
uniform sampler2D uSampler2; // Textura superior (espuma/reflexos)
uniform float timeFactor;

void main() {
    // mostrar a textura base (água) com as coordenadas animadas
    vec4 waterColor = texture2D(uSampler, vAnimatedTexCoord);

    // mostrar a textura da espuma/reflexos com as mesmas coordenadas
    vec4 overlayTexture = texture2D(uSampler2, vAnimatedTexCoord);

    
    waterColor = mix(waterColor, overlayTexture, 0.3); 

    // Ajustar tons para um efeito mais aquático
    waterColor.b *= 1.2;
    waterColor.r *= 0.8;
    waterColor.g *= 0.9;
    
    gl_FragColor = waterColor;
}
