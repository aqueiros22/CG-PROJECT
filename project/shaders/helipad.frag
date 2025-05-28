#ifdef GL_ES
precision highp float;
#endif

varying vec2 vTextureCoord;

uniform sampler2D uTexture1; // Textura 1 (atual)
uniform sampler2D uTexture2; // Textura 2 (alvo)
uniform float uMixFactor;    // Fator de mistura entre 0.0 e 1.0

void main() {
    // Amostragem das duas texturas
    vec4 texColor1 = texture2D(uTexture1, vTextureCoord);
    vec4 texColor2 = texture2D(uTexture2, vTextureCoord);
    
    // Criar um padrão de transição mais interessante baseado na posição
    vec2 center = vec2(0.5, 0.5);
    float dist = length(vTextureCoord - center);
    
    // Efeito de onda circular para a transição
    float wave = sin(dist * 15.0 - uMixFactor * 3.14159) * 0.5 + 0.5;
    
    // Aplicar um efeito de transição radial a partir do centro
    float radialFactor = smoothstep(0.0, 0.8, uMixFactor - dist * 0.5);
    
    // Combinar os dois efeitos para uma transição mais interessante
    float finalMix = mix(
        uMixFactor,                   // Transição global uniforme
        radialFactor * (1.0 + 0.2 * wave),  // Transição radial com efeito de onda
        0.7                           // Peso entre os dois métodos
    );
    
    // Garantir que o fator de mistura está entre 0 e 1
    finalMix = clamp(finalMix, 0.0, 1.0);
    
    // Misturar as duas texturas usando o fator de mistura final
    vec4 finalColor = mix(texColor1, texColor2, finalMix);
    
    // Aplicar a cor misturada
    gl_FragColor = finalColor;
} 