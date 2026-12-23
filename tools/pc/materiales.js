// Materiales: PBR de three.js con la luz horneada en Blender por grupos. Cada grupo (estudio, ventiladores, componentes) tiene su propio
// mando, así que encender el RGB cambia de verdad la luz de toda la caja, con sus sombras y rebotes, y cuesta dos lecturas de textura.
import { PLACA, CPU, COLOR } from "./config.js";

export function materiales(T, tex) {
  const lin = c => new T.Color(c), u = {
    uCielo: { value: 0 }, uClave: { value: 0 }, uVF: { value: lin(COLOR.frio) }, uVT: { value: lin(COLOR.frio) }, uComp: { value: lin(COLOR.hielo) }, uGPU: { value: lin(COLOR.hielo) }, uRam: { value: lin(COLOR.frio) },
    uAng: { value: 0 }, uAngG: { value: 0 }, uBloque: { value: 0 }, uSSD: { value: 0 }, uT: { value: 0 }, uDatos: { value: new T.Vector4() }, uAcento: { value: lin(COLOR.frio) }, uCalorC: { value: lin(COLOR.calor) }, uCalor: { value: 0 }, uBorde: { value: lin("#000") },
  };
  const VERT = `attribute vec4 c4; varying vec4 vC; varying vec3 vW, vL; varying vec2 vU;
    #ifdef VENT
      attribute vec2 aG; varying vec2 vG; uniform float uAng, uAngG;
      vec2 gira(vec2 q, float a){ float s = sin(a), c = cos(a); return vec2(q.x * c - q.y * s, q.x * s + q.y * c); }
    #endif
  `, FRAG = `varying vec4 vC; varying vec3 vW, vL; varying vec2 vU;
    uniform sampler2D t1, t2, tPista; uniform float uCielo, uClave, uPose, uBloque, uSSD, uT, uCalor; uniform vec3 uBorde, uVF, uVT, uComp, uGPU, uAcento, uCalorC; uniform vec4 uDatos;
    #ifdef VENT
      varying vec2 vG;
    #endif
  `;
  /** tipo: FIJO, PCB, MOVIL, VENT; pose = montado (0) o despiezado (1) */
  const pbr = (tipo, { t1, t2, pose, extra = {}, vert = "", emis = "" } = {}) => {
    const m = new T.MeshStandardMaterial({ roughness: 1, metalness: 1 }), uu = { ...u, t1: { value: t1 || null }, t2: { value: t2 || null }, tPista: { value: tex.pistas || null }, uPose: pose || { value: 0 }, ...extra };
    m.defines = { ...m.defines, [tipo]: 1 }; m.extensions = {};
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, uu);
      s.vertexShader = VERT + (extra.__v || "") + s.vertexShader
        .replace("#include <beginnormal_vertex>", `#include <beginnormal_vertex>
          #ifdef GIRA
            objectNormal.xy = gira(objectNormal.xy, GIRA + aG.y);
          #endif`)
        .replace("#include <begin_vertex>", `#include <begin_vertex>
          vC = c4; vU = uv; vL = position;
          #ifdef VENT
            vG = aG;
          #endif
          #ifdef GIRA
            transformed.xy = gira(transformed.xy, GIRA + aG.y);
          #endif ${vert}`)
        .replace("#include <project_vertex>", `#include <project_vertex>
          vec4 w4 = vec4(transformed, 1.);
          #ifdef USE_INSTANCING
            w4 = instanceMatrix * w4;
          #endif
          vW = (modelMatrix * w4).xyz;`);
      s.fragmentShader = FRAG + (extra.__f || "") + s.fragmentShader
        .replace("#include <map_fragment>", `
          float metal = step(.5, vC.a), rug = vC.a * 2. - metal; diffuseColor.rgb = pow(vC.rgb, vec3(mix(2.2, mix(1.45, 2.15, smoothstep(.22, .6, vC.g)), metal))); vec3 brilla = vec3(0.);
          #ifdef FIJO
            if (vW.x < -2.3 && length(vW.zy - vec2(1.17, 3.8)) < .6) { diffuseColor.rgb *= .1; rug = .95; }          // la rejilla de detrás del ventilador, casi a oscuras: entre aspas en marcha parpadearía
          #endif
          #ifdef PCB
            vec2 q = vec2((vW.x - ${PLACA.x.toFixed(3)}) / ${PLACA.w.toFixed(3)}, (${PLACA.y.toFixed(3)} - vW.y) / ${PLACA.h.toFixed(3)}); vec3 pi = texture2D(tPista, q).rgb; float cara = smoothstep(.09, .099, vW.z);
            pi.rg *= cara; diffuseColor.rgb = mix(mix(vec3(.0065, .0075, .009), vec3(.028, .032, .038), pi.r), vec3(.42), pi.g * .8); rug = mix(.44, .3, pi.r); metal = pi.r * .6;
            // los datos corren por las pistas de verdad: cada zona tiene su intensidad
            vec2 b = q * vec2(${PLACA.w.toFixed(2)}, ${PLACA.h.toFixed(2)}); float zr = step(1.325, b.x) * step(b.x, 1.57) * step(.24, b.y) * step(b.y, 1.62) * step(-.55, (b.x - 1.325) * 2.4 - max(b.y - 1.12, 0.)),
              zs = step(b.x, .64 + .16 * smoothstep(1.36, 1.24, b.y)) * step(.5, b.x) * step(1.09, b.y) * step(b.y, 1.56), zc = step(1.12, b.y) * step(b.y, 2.12) * step(1.225 + max(0., b.y - 1.7) * .7, b.x) * step(b.x, 1.75) * step(b.y - 1.14, (b.x - 1.0) * 2.2) * step(1.225, b.x) * (1. - step(b.x, 1.42) * step(1.5, b.y)),
              zg = step(1.10, b.y) * step(b.y, 1.80) * step(.54, b.x) * step(b.x, 1.4) * (1. - zs) * (1. - zc);
            zc = max(zc, step(1.36, b.x) * step(b.x, 2.36) * step(2.18, b.y) * step(b.y, 2.95));
            float on = zr * uDatos.x + zg * uDatos.y + zs * uDatos.z + zc * uDatos.w, id = floor(mix(b.y, b.x, max(zg, zc)) * 34.), f = pi.b * 1.6 - uT * .42 + fract(sin(id * 12.98) * 437.5) * .9;
            float pulso = smoothstep(.0, .42, fract(f)) * smoothstep(1., .72, fract(f)); brilla = uAcento * pi.r * on * (.32 + 3.4 * pulso * pulso);
          #endif`)
        .replace("#include <roughnessmap_fragment>", "float roughnessFactor = clamp(rug, .05, 1.);").replace("#include <metalnessmap_fragment>", "float metalnessFactor = metal;")
        .replace("#include <normal_fragment_maps>", `
          #ifdef FIJO
            { // los biseles de las lamas miden menos que un píxel de lejos y sus brillos se encenderían y apagarían al moverse: ahí toman la cara de la lama
              float px = length(fwidth(vW)); vec3 nx = normalize((viewMatrix * vec4(1., 0., 0., 0.)).xyz), ny = normalize((viewMatrix * vec4(0., 1., 0., 0.)).xyz); float lejos = smoothstep(.0025, .0065, px);
              normal = normalize(mix(normal, nx, step(2.30, vW.x) * lejos * smoothstep(.15, .5, dot(normal, nx)))); normal = normalize(mix(normal, ny, step(5.04, vW.y) * lejos * smoothstep(.15, .5, dot(normal, ny))));
            }
          #endif`)
        .replace("#include <emissivemap_fragment>", `totalEmissiveRadiance += brilla; ${emis}`)
        .replace("#include <aomap_fragment>", `
          vec3 a = vec3(1.), irr; float cav = 1., ciel = 1.;
          #if defined(FIJO) || defined(PCB)
            a = texture2D(t1, vU).rgb; a *= a; vec3 b2 = texture2D(t2, vU).rgb; b2 *= b2; cav = a.b; ciel = a.r;
            float cer = smoothstep(.62, .26, length(vW.xy - vec2(${CPU[0].toFixed(2)}, ${CPU[1].toFixed(2)}))) * step(vW.z, .6) * (1. - uBloque) * .85; ciel *= 1. - cer; a.g *= 1. - cer;
            irr = vec3(ciel * uCielo + a.g * 1.6 * uClave) + b2.r * 1.6 * uVF + b2.g * 1.8 * uVT + b2.b * .6 * uComp + cer * .10 * uComp;
          #elif defined(MOVIL)
            a = texture2D(t1, vU).rgb; vec3 b2 = texture2D(t2, vU).rgb; a *= a; b2 *= b2; ciel = mix(a.r, b2.r, uPose); cav = clamp(ciel * 2.2, 0., 1.);
            irr = vec3(ciel * uCielo + mix(a.g, b2.g, uPose) * 1.6 * uClave) + a.b * (1. - uPose) * uVT + b2.b * .6 * uPose * uComp;
          #else
            cav = texture2D(t1, vU).r; cav *= cav; ciel = cav * mix(.5, .16, vG.x); float rr = length(vL.xy); vec3 anillo = mix(uVF, uVT, vG.x);
            #ifdef GRAFICA
              irr = vec3(cav * (uCielo * .8 + uClave * .5 * uPose)) + uGPU * .02; ciel = cav * mix(.25, .8, uPose);
            #else
              irr = vec3(cav * (uCielo * .35 + uClave * .06)) + anillo * cav * (.10 + .75 * smoothstep(.2, .57, rr) * smoothstep(-.14, .1, vL.z));
            #endif
          #endif
          float occ = clamp(cav * mix(.12, 1., clamp(ciel * 1.7, 0., 1.)), 0., 1.); vec3 rgbL = max(irr - vec3(ciel * uCielo), 0.);
          reflectedLight.indirectDiffuse = irr * material.diffuseColor; reflectedLight.indirectSpecular *= occ; reflectedLight.indirectSpecular += rgbL * material.specularColor * mix(.8, .35, roughnessFactor);
          float nv = 1. - saturate(dot(geometryNormal, geometryViewDir)); vec3 dn = fwidth(geometryNormal); float fuera = max(max(step(2.36, vW.x), step(vW.x, -2.38)), max(step(5.08, vW.y), max(step(vW.y, .24), step(1.86, vW.z))));      // solo la carcasa, y nada más fino que un píxel
          reflectedLight.indirectSpecular += uBorde * nv * nv * nv * cav * fuera * (1. - smoothstep(.15, .6, length(dn))) * (.3 + .7 * smoothstep(-.3, .8, (vec4(geometryNormal, 0.) * viewMatrix).y + .35));
          reflectedLight.directDiffuse *= cav; reflectedLight.directSpecular *= cav;`);
    };
    m.customProgramCacheKey = () => tipo + JSON.stringify(m.defines) + vert.length + emis.length; return m;
  };
  /** plásticos difusores y ledes: color por encima de 1 para que el revelado los haga brillar */
  const led = (k, inst, bl = 5) => {
    const m = new T.ShaderMaterial({ uniforms: { c: k, c2: u.uVT, bl: { value: bl } }, vertexShader: `${inst ? "attribute vec2 aG; varying vec2 vG;" : ""} varying vec3 vN, vV; void main(){ ${inst ? "vG = aG;" : ""} mat4 M = modelViewMatrix;
      #ifdef USE_INSTANCING
        M = M * instanceMatrix;
      #endif
      vec4 e = M * vec4(position, 1.); vN = mat3(M) * normal; vV = -e.xyz; gl_Position = projectionMatrix * e; }`,
      fragmentShader: `uniform vec3 c, c2; uniform float bl; varying vec3 vN, vV; ${inst ? "varying vec2 vG;" : ""} void main(){ vec3 k = ${inst ? "mix(c, c2, vG.x)" : "c"}; float f = abs(dot(normalize(vN), normalize(vV))); gl_FragColor = vec4(k * (.35 + .65 * f) * bl + vec3(dot(k, vec3(.33))) * f * .28 * bl + .004, 1.); }` });
    return m;
  };
  const cristal = new T.MeshStandardMaterial({ color: 0, roughness: .06, metalness: 0, transparent: true, depthWrite: false, premultipliedAlpha: true, side: T.FrontSide }); cristal.userData.op = { value: 1 };
  cristal.onBeforeCompile = s => { s.uniforms.uOp = cristal.userData.op; s.fragmentShader = "uniform float uOp;\n" + s.fragmentShader.replace("#include <opaque_fragment>", "gl_FragColor = vec4(outgoingLight * .42 * uOp, .12 * uOp);").replace("#include <premultiplied_alpha_fragment>", ""); };
  return { u, pbr, led, cristal };
}
