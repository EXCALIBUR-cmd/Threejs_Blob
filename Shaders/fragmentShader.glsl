precision highp float;
uniform float uColorChange;
varying vec2 vUv;
varying float vElevation;
void main() {
    vec4 c1 = vec4(1., .5765, .7176, 1.);
    vec4 c2 = vec4(0.92, 0.92, 0.92, 1.0);

    vec4 c3 = vec4(1., .9216, .8588, 1.);
    vec4 c4 = vec4(1., .9686, .9451, 1.);
    float v = smoothstep(-.14, .14, vElevation);
    vec4 color1 = mix(c1, c2, v);
    vec4 color2 = mix(c3, c4, v);
    vec4 color = mix(color1, color2, uColorChange);
    gl_FragColor = color;
}   