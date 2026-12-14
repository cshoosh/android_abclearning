shader_type spatial;
render_mode unshaded, cull_disabled;
uniform sampler2D tile : source_color, filter_linear_mipmap, repeat_enable;
uniform sampler2D path_tile : source_color, filter_linear_mipmap, repeat_enable;
uniform float orbit_distance;
uniform int kind = 0;
varying vec3 world;
varying float lighting;
void vertex() {
  world = (MODEL_MATRIX * vec4(VERTEX,1.0)).xyz;
  vec3 n = normalize(MODEL_NORMAL_MATRIX * NORMAL);
  lighting = .72 + .23 * max(n.y,0.) + .25 * max(dot(n,normalize(vec3(-.42,.82,.42))),0.);
}
void fragment() {
  if ((kind == 2 || kind == 3 || kind == 4 || kind == 7) && -VERTEX.z < orbit_distance - 0.65) {
    vec2 at_lion = VERTEX.xy * orbit_distance / max(0.1, -VERTEX.z);
    float edge = smoothstep(0.82, 1.16, length(at_lion / vec2(1.25, 1.45)));
    float pattern = fract(0.5 + dot(mod(floor(FRAGCOORD.xy), 4.0), vec2(0.25, 0.5625)));
    if (edge <= pattern) discard;
  }
  vec2 uv = vec2(UV.x,1.-UV.y);
  vec3 base = COLOR.rgb;
  if (kind == 1) {
    vec3 a = texture(tile,uv*19.).rgb;
    vec3 b = texture(path_tile,uv*14.63).rgb;
    base = mix(a*vec3(.82,1.04,.92), b, COLOR.r);
    base *= .91 + .09 * sin(world.z*1.7+sin(world.x*2.1))*sin(world.x*.9-world.z*.4);
  } else if (kind == 2 || kind == 3 || kind == 4 || kind == 5) {
    vec4 tex = texture(tile,uv);
    if (kind == 4 && tex.a < .39) discard;
    base = (kind == 5 ? vec3(1.) : COLOR.rgb) * tex.rgb;
  } else if (kind == 6) {
    float ripples=sin(world.x*12.+sin(world.z*4.-TIME*1.4))+sin(world.z*15.+world.x*6.-TIME);
    base=mix(vec3(.16,.53,.53),vec3(.63,.84,.72),smoothstep(1.62,1.95,ripples)*.56);
  }
  if (kind != 5) {
    if (kind != 4) base *= lighting;
    float haze = smoothstep(8.,46.,length(VERTEX))*.5;
    base = mix(base,vec3(.53,.72,.65),haze);
  }
  ALBEDO = base;
}
