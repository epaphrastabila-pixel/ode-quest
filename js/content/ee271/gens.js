// EE 271 generated drills: fresh numbers every time, answers computed by engine/semi.js.
import * as S from '../../engine/semi.js';

const pick = (rand, a) => a[Math.floor(rand() * a.length)];
/** LaTeX for a number in engineering style: 1.5\times10^{10} */
export const sci = (x, d = 3) => {
  if (x === 0) return '0';
  const e = Math.floor(Math.log10(Math.abs(x)));
  if (e >= -2 && e <= 3) return String(+x.toPrecision(d));
  const m = +(x / 10 ** e).toPrecision(d);
  return `${m}\\times10^{${e}}`;
};
const num = (q, ans, show, explain, extra = {}) => ({ type: 'input', q, num: ans, rel: 0.03, show, explain, hint: 'Answers within 3 % are accepted. Scientific notation like 2.25e4 or 2.25*10^4 works.', ...extra });

export const gMinority = () => ({ type: 'gen', make: (rand) => {
  const nType = rand() < 0.5, N = pick(rand, [1, 2, 5]) * 10 ** pick(rand, [14, 15, 16, 17]), m = S.minority(N);
  return num(`Silicon at 300 K ($n_i = 1.5\\times10^{10}\\,\\text{cm}^{-3}$) is doped with ${nType ? `donors $N_d` : `acceptors $N_a`} = ${sci(N)}\\,\\text{cm}^{-3}$. Find the <b>${nType ? 'hole' : 'electron'}</b> concentration (cm⁻³).`,
    m, `$${sci(m)}\\ \\text{cm}^{-3}$`, `Majority: $${nType ? 'n_0 \\approx N_d' : 'p_0 \\approx N_a'} = ${sci(N)}$. Mass action $n_0p_0 = n_i^2$ gives the minority: $${sci(2.25e20)} / ${sci(N)} = ${sci(m)}$.`);
} });

export const gConductivity = () => ({ type: 'gen', make: (rand) => {
  const N = pick(rand, [1, 2, 5]) * 10 ** pick(rand, [15, 16]), s = S.sigma(N, 0);
  return num(`n-type silicon with $N_d = ${sci(N)}\\,\\text{cm}^{-3}$ and $\\mu_n = 1350\\,\\text{cm}^2/\\text{V·s}$. Ignoring holes, find the conductivity $\\sigma$ in S/cm.`,
    s, `$${sci(s)}\\ \\text{S/cm}$`, `$\\sigma = q\\mu_n n = 1.602\\times10^{-19} \\times 1350 \\times ${sci(N)} = ${sci(s)}$ S/cm. (Holes add $q\\mu_p p$, but $p = n_i^2/N_d$ is tiny.)`);
} });

export const gBuiltIn = () => ({ type: 'gen', make: (rand) => {
  const Na = pick(rand, [1, 2, 5]) * 10 ** pick(rand, [15, 16, 17]), Nd = pick(rand, [1, 2, 5]) * 10 ** pick(rand, [15, 16, 17]), v = S.builtIn(Na, Nd);
  return num(`A silicon PN junction has $N_a = ${sci(Na)}$ and $N_d = ${sci(Nd)}\\,\\text{cm}^{-3}$. With $V_T = 26$ mV and $n_i = 1.5\\times10^{10}$, find the built-in potential $V_0$ (V).`,
    v, `$${v.toFixed(3)}$ V`, `$V_0 = V_T \\ln\\dfrac{N_aN_d}{n_i^2} = 0.026 \\ln\\dfrac{${sci(Na * Nd)}}{2.25\\times10^{20}} = ${v.toFixed(3)}$ V.`, { rel: 0.01 });
} });

export const gDiodeV = () => ({ type: 'gen', make: (rand) => {
  const Is = pick(rand, [1, 2, 5]) * 10 ** pick(rand, [-15, -14, -13]), I = pick(rand, [0.5, 1, 2, 5, 10]) * 1e-3, v = S.diodeV(I, Is);
  return num(`A diode has $I_S = ${sci(Is)}$ A. What forward voltage gives $I_D = ${I * 1e3}$ mA? ($V_T = 26$ mV, answer in volts.)`,
    v, `$${v.toFixed(3)}$ V`, `$V_D = V_T \\ln(I_D/I_S + 1) = 0.026\\ln(${sci(I / Is)}) = ${v.toFixed(3)}$ V.`, { rel: 0.01 });
} });

export const gRd = () => ({ type: 'gen', make: (rand) => {
  const I = pick(rand, [0.5, 1, 2, 2.6, 5, 10, 13]) * 1e-3, r = S.rd(I);
  return num(`A diode is biased at $I_D = ${+(I * 1e3).toFixed(2)}$ mA. Find its small-signal resistance $r_d$ in ohms ($V_T = 26$ mV).`, r, `$${+r.toPrecision(3)}\\ \\Omega$`, `$r_d = V_T / I_D = 26\\text{ mV} / ${+(I * 1e3).toFixed(2)}\\text{ mA} = ${+r.toPrecision(3)}\\ \\Omega$.`);
} });

export const gRipple = () => ({ type: 'gen', make: (rand) => {
  const Vp = pick(rand, [5, 10, 12, 15]), R = pick(rand, [500, 1000, 2000]), C = pick(rand, [100, 220, 470, 1000]) * 1e-6, full = rand() < 0.5, v = S.ripple(Vp, 50, R, C, full);
  return num(`A ${full ? 'full' : 'half'}-wave rectifier with a $${C * 1e6}\\ \\mu$F capacitor feeds a $${R}\\ \\Omega$ load. The peak output is ${Vp} V and the mains is 50 Hz. Estimate the peak-to-peak ripple (V).`,
    v, `$${+v.toPrecision(3)}$ V`, `$V_r \\approx \\dfrac{V_p}{${full ? '2' : ''}fRC} = \\dfrac{${Vp}}{${full ? '2\\times' : ''}50\\times${R}\\times${sci(C)}} = ${+v.toPrecision(3)}$ V. ${full ? 'Full-wave charges the capacitor twice per cycle, so the ripple halves.' : ''}`);
} });

export const gZener = () => ({ type: 'gen', make: (rand) => {
  const Vin = pick(rand, [9, 12, 15]), Vz = pick(rand, [3.3, 5.1, 6.2]), R = pick(rand, [100, 220, 330, 470]), IL = pick(rand, [0, 2, 5, 10]) * 1e-3, z = S.zener({ Vin, Vz, R, IL });
  return num(`A ${Vz} V Zener regulator is fed from ${Vin} V through ${R} Ω and supplies a load drawing ${IL * 1e3} mA. Find the Zener current in mA.`,
    z.IZ * 1e3, `$${+(z.IZ * 1e3).toPrecision(3)}$ mA`, `Resistor current $(${Vin} - ${Vz})/${R} = ${+(z.IR * 1e3).toPrecision(3)}$ mA; the load takes ${IL * 1e3} mA, so the Zener carries the rest: ${+(z.IZ * 1e3).toPrecision(3)} mA.`);
} });

export const gAlphaBeta = () => ({ type: 'gen', make: (rand) => {
  if (rand() < 0.5) { const b = pick(rand, [49, 99, 150, 199, 250]), a = S.alpha(b); return num(`A BJT has $\\beta = ${b}$. Find $\\alpha$.`, a, `$${a.toFixed(4)}$`, `$\\alpha = \\dfrac{\\beta}{\\beta+1} = \\dfrac{${b}}{${b + 1}} = ${a.toFixed(4)}$.`, { rel: 0.0005 }); }
  const a = pick(rand, [0.98, 0.99, 0.995, 0.96]), b = S.betaOf(a);
  return num(`A BJT has $\\alpha = ${a}$. Find $\\beta$.`, b, `$${+b.toPrecision(4)}$`, `$\\beta = \\dfrac{\\alpha}{1-\\alpha} = \\dfrac{${a}}{${+(1 - a).toFixed(3)}} = ${+b.toPrecision(4)}$.`, { rel: 0.01 });
} });

export const gFixedBias = () => ({ type: 'gen', make: (rand) => {
  const VCC = pick(rand, [9, 12, 15]), RB = pick(rand, [220, 330, 470, 680]) * 1e3, RC = pick(rand, [1, 1.5, 2.2]) * 1e3, beta = pick(rand, [50, 80, 100]), b = S.fixedBias({ VCC, RB, RC, beta });
  const askVce = rand() < 0.5 && b.VCE > 0.3;
  return askVce ? num(`Fixed bias: $V_{CC} = ${VCC}$ V, $R_B = ${RB / 1e3}$ kΩ, $R_C = ${RC / 1e3}$ kΩ, $\\beta = ${beta}$, $V_{BE} = 0.7$ V. Find $V_{CE}$ (V).`, b.VCE, `$${b.VCE.toFixed(2)}$ V`, `$I_B = (${VCC} - 0.7)/${RB / 1e3}\\text{k} = ${+(b.IB * 1e6).toPrecision(3)}\\ \\mu$A, $I_C = \\beta I_B = ${+(b.IC * 1e3).toPrecision(3)}$ mA, $V_{CE} = ${VCC} - I_CR_C = ${b.VCE.toFixed(2)}$ V.`)
    : num(`Fixed bias: $V_{CC} = ${VCC}$ V, $R_B = ${RB / 1e3}$ kΩ, $\\beta = ${beta}$, $V_{BE} = 0.7$ V. Find $I_C$ in mA.`, b.IC * 1e3, `$${+(b.IC * 1e3).toPrecision(3)}$ mA`, `$I_B = \\dfrac{V_{CC}-V_{BE}}{R_B} = ${+(b.IB * 1e6).toPrecision(3)}\\ \\mu$A and $I_C = \\beta I_B = ${+(b.IC * 1e3).toPrecision(3)}$ mA. Note how $I_C$ depends directly on $\\beta$: the weakness of this bias.`);
} });

export const gGm = () => ({ type: 'gen', make: (rand) => {
  const IC = pick(rand, [0.26, 0.5, 1, 2, 2.6, 5]) * 1e-3, beta = pick(rand, [100, 150, 200]), g = S.gm(IC);
  if (rand() < 0.5) return num(`A BJT is biased at $I_C = ${+(IC * 1e3)}$ mA. Find $g_m$ in mA/V ($V_T = 26$ mV).`, g * 1e3, `$${+(g * 1e3).toPrecision(3)}$ mA/V`, `$g_m = I_C/V_T = ${+(IC * 1e3)}\\text{ mA}/26\\text{ mV} = ${+(g * 1e3).toPrecision(3)}$ mA/V.`);
  const rp = S.rpi(beta, g);
  return num(`A BJT with $\\beta = ${beta}$ is biased at $I_C = ${+(IC * 1e3)}$ mA. Find $r_\\pi$ in kΩ.`, rp / 1e3, `$${+(rp / 1e3).toPrecision(3)}$ kΩ`, `$g_m = I_C/V_T$, then $r_\\pi = \\beta/g_m = ${beta} \\times 26\\text{ mV}/${+(IC * 1e3)}\\text{ mA} = ${+(rp / 1e3).toPrecision(3)}$ kΩ.`);
} });

export const gCEGain = () => ({ type: 'gen', make: (rand) => {
  const IC = pick(rand, [0.5, 1, 2]) * 1e-3, RC = pick(rand, [1, 2, 4.7]) * 1e3, RE = rand() < 0.5 ? 0 : pick(rand, [100, 220, 470]), A = S.ceGain(S.gm(IC), RC, RE);
  return num(`A common-emitter stage: $I_C = ${IC * 1e3}$ mA, $R_C = ${RC / 1e3}$ kΩ${RE ? `, emitter degeneration $R_E = ${RE}\\ \\Omega$` : ''}. Ignoring Early effect, find the voltage gain $A_v$ (include the sign).`,
    A, `$${+A.toPrecision(3)}$`, RE ? `$A_v = -\\dfrac{R_C}{1/g_m + R_E} = -\\dfrac{${RC}}{${+(26 / (IC * 1e3)).toPrecision(3)} + ${RE}} = ${+A.toPrecision(3)}$. Degeneration trades gain for linearity.` : `$A_v = -g_mR_C = -\\dfrac{${IC * 1e3}\\text{ mA}}{26\\text{ mV}}\\times${RC} = ${+A.toPrecision(3)}$. The minus sign means the output is inverted.`);
} });

export const gJfet = () => ({ type: 'gen', make: (rand) => {
  const IDSS = pick(rand, [8, 10, 12, 16]) * 1e-3, VP = -pick(rand, [3, 4, 5, 6]), VGS = -pick(rand, [0, 0.5, 1, 1.5, 2, 2.5]), id = S.jfetID(VGS, IDSS, VP);
  return num(`An n-channel JFET has $I_{DSS} = ${IDSS * 1e3}$ mA and $V_P = ${VP}$ V. In saturation with $V_{GS} = ${VGS}$ V, find $I_D$ in mA.`, id * 1e3, `$${+(id * 1e3).toPrecision(3)}$ mA`, `Shockley's equation: $I_D = I_{DSS}(1 - V_{GS}/V_P)^2 = ${IDSS * 1e3}(1 - ${VGS}/${VP})^2 = ${+(id * 1e3).toPrecision(3)}$ mA.`);
} });

export const gMos = () => ({ type: 'gen', make: (rand) => {
  const k = pick(rand, [0.2, 0.5, 1]) * 1e-3, VT = pick(rand, [1, 1.5, 2]), VGS = VT + pick(rand, [0.5, 1, 2, 3]), id = S.mosID(VGS, VT, k);
  return num(`An n-channel E-MOSFET has $k = ${k * 1e3}$ mA/V² and $V_T = ${VT}$ V. In saturation with $V_{GS} = ${VGS}$ V, find $I_D$ in mA.`, id * 1e3, `$${+(id * 1e3).toPrecision(3)}$ mA`, `$I_D = k(V_{GS} - V_T)^2 = ${k * 1e3}\\times(${VGS} - ${VT})^2 = ${+(id * 1e3).toPrecision(3)}$ mA. Below $V_T$ there is no channel and $I_D = 0$.`);
} });

export const gOpAmp = () => ({ type: 'gen', make: (rand) => {
  const R1 = pick(rand, [1, 2.2, 4.7, 10]) * 1e3, R2 = pick(rand, [10, 22, 47, 100]) * 1e3, inv = rand() < 0.5, G = inv ? S.inverting(R2, R1) : S.nonInverting(R2, R1);
  return num(inv ? `An ideal inverting amplifier has $R_1 = ${R1 / 1e3}$ kΩ (input) and $R_F = ${R2 / 1e3}$ kΩ (feedback). Find the gain $V_{out}/V_{in}$.` : `An ideal non-inverting amplifier has $R_F = ${R2 / 1e3}$ kΩ from the output to the − input and $R_G = ${R1 / 1e3}$ kΩ from the − input to ground. Find the gain.`,
    G, `$${+G.toPrecision(4)}$`, inv ? `The − input is a virtual ground, so $V_{in}/R_1 = -V_{out}/R_F$ and $A = -R_F/R_1 = ${+G.toPrecision(4)}$.` : `Virtual short: $V_- = V_{in}$, and $V_-$ is the divider $V_{out}R_G/(R_F+R_G)$. So $A = 1 + R_F/R_G = ${+G.toPrecision(4)}$.`, { rel: 0.002 });
} });

export const gCutoff = () => ({ type: 'gen', make: (rand) => {
  const [m, Eg] = pick(rand, [['silicon', 1.1], ['GaAs', 1.4], ['germanium', 0.66], ['InGaAs', 0.75]]), l = S.cutoffUm(Eg);
  return num(`What is the upper cut-off wavelength (µm) of a ${m} photodiode ($E_g = ${Eg}$ eV)?`, l, `$${l.toFixed(3)}\\ \\mu$m`, `$\\lambda_c(\\mu m) = 1.24/E_g(\\text{eV}) = 1.24/${Eg} = ${l.toFixed(3)}\\ \\mu$m. Longer wavelengths carry less than $E_g$ per photon and are not absorbed.`, { rel: 0.01 });
} });

export const gSolar = () => ({ type: 'gen', make: (rand) => {
  const IL = pick(rand, [10, 20, 35, 50]) * 1e-3, Is = pick(rand, [1, 5]) * 10 ** pick(rand, [-12, -11, -10]), v = S.solarVoc(IL, Is);
  return num(`A solar cell under light gives $I_L = ${IL * 1e3}$ mA and has $I_S = ${sci(Is)}$ A. Find the open-circuit voltage $V_{oc}$ (V), with $V_T = 26$ mV.`, v, `$${v.toFixed(3)}$ V`, `At open circuit no current leaves, so $I_L = I_S(e^{V_{oc}/V_T} - 1)$, giving $V_{oc} = V_T\\ln(I_L/I_S + 1) = ${v.toFixed(3)}$ V. A smaller $I_S$ gives a larger $V_{oc}$ (logarithmically).`, { rel: 0.01 });
} });

export const gUjt = () => ({ type: 'gen', make: (rand) => {
  const RB1 = pick(rand, [4, 5, 6, 7]) * 1e3, RB2 = pick(rand, [2, 3, 4]) * 1e3, VBB = pick(rand, [10, 12, 15, 20]), e = S.eta(RB1, RB2), vp = S.ujtVp(e, VBB);
  return num(`A UJT has $R_{B1} = ${RB1 / 1e3}$ kΩ, $R_{B2} = ${RB2 / 1e3}$ kΩ and $V_{BB} = ${VBB}$ V. Taking the emitter diode drop as 0.7 V, find the peak-point voltage $V_P$.`, vp, `$${vp.toFixed(2)}$ V`, `$\\eta = R_{B1}/(R_{B1}+R_{B2}) = ${e.toFixed(3)}$, and $V_P = \\eta V_{BB} + V_D = ${(e * VBB).toFixed(2)} + 0.7 = ${vp.toFixed(2)}$ V.`, { rel: 0.01 });
} });
