#ifdef GL_ES
precision highp float;
#endif

varying vec4 vPosition;

void main() {
   
    if (vPosition.y > 0.5) {
        gl_FragColor = vec4(1.0, 1.0, 0.2, 1.0); // Amarelo (metade superior)
    } else {
        gl_FragColor = vec4(0.5, 0.5, 1.0, 1.0); // Azul (metade inferior)
    }
}