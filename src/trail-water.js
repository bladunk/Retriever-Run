// These rain-filled depressions belong to the soil. Never spawn an
// obstacle or consume a course RNG draw. Sample the same core for paws.
export function shallowRut(x, d, region) {
  if (region >= 13 || region === 7) return false
  const offset = x + .24*Math.sin(.22*d) + .11*Math.sin(.51*d)
  const rut = Math.min(Math.abs(offset), Math.abs(Math.abs(offset)-2.26))
  const fill = Math.sin(.107*d+x*.83) + .52*Math.cos(.31*d-x*1.3) + .2*Math.sin(d*1.27+x)
  return rut < .16 && fill > .94
}

export const rainTracks = `
  float standing = 0.;
  if (onGround && !onWood && abs(vFieldUv.x)<1.24 && vRegionalSurface.x < 13. &&
      abs(vRegionalSurface.x-7.)>.5) {
    float x = vFieldUv.x*2.5, d = -vFieldUv.y*2.5;
    float fill = sin(.107*d+x*.83) + .52*cos(.31*d-x*1.3) + .2*sin(d*1.27+x);
    float offset = x + .24*sin(.22*d) + .11*sin(.51*d);
    float rut = min(abs(offset),abs(abs(offset)-2.26));
    float grit = sin(29.*x+7.1*d)*cos(11.*d-17.*x);
    float depth = min(fill-.86,.165-rut + .085*sin(3.1*d+x*9.)) + .085*grit;
    float silt = smoothstep(-.28,.04,depth);
    standing = smoothstep(-.035,.105,depth);
    diffuseColor.rgb *= 1.-.44*silt;
    vec3 gleam = vec3(.157,.155,.121) * (.94+.24*grit+.09*sin(46.*d+5.*x));
    diffuseColor.rgb = mix(diffuseColor.rgb,gleam,standing*.44);
  }
`
