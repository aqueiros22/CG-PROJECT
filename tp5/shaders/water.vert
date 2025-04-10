attribute vec3 aVertexPosition;
attribute vec3 aVertexNormal;
attribute vec2 aTextureCoord;

uniform mat4 uMVMatrix;
uniform mat4 uPMatrix;
uniform float timeFactor;
uniform sampler2D uSampler2; // The waterMap texture

varying vec2 vTextureCoord;
varying vec2 vAnimatedTexCoord; // Coordenadas animadas para a espuma/reflexo

void main() {
    // Direção do fluxo (movimento na diagonal)
    vec2 flowDirection = normalize(vec2(1.0, 1.0));

    // Criar deslocamento baseado no tempo
    float timeOffset = timeFactor * 0.005; 
    vec2 animatedTexCoord = aTextureCoord - flowDirection * timeOffset;

    // mostrar o mapa de altura para deformação da onda
    vec4 heightMapColor = texture2D(uSampler2, animatedTexCoord);
    float heightValue = heightMapColor.r; // Usa o canal vermelho para altura

    // Aplicar deslocamento vertical baseado na altura da onda
    float waveHeight = heightValue * 0.05;
    vec3 wavePosition = aVertexPosition + aVertexNormal * waveHeight;

    // Transformação final da posição
    gl_Position = uPMatrix * uMVMatrix * vec4(wavePosition, 1.0);
    
    // Passar as coordenadas para o fragment shader
    vTextureCoord = aTextureCoord;
    vAnimatedTexCoord = animatedTexCoord; // Agora move a espuma/reflexos corretamente
}
