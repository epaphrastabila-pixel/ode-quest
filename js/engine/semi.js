// Semiconductor-device formulas used by EE 271 lessons and generated drills (standard textbook forms; the
// slide equations were images, so these follow the usual notation of the course references).
export const Q = 1.602e-19;          // electron charge (C)
export const K_EV = 86.2e-6;         // Boltzmann constant (eV/K), as on the Lecture 1 slide
export const VT = 0.026;             // thermal voltage at room temperature (V), the usual hand-calculation value
export const SI = { B: 5.23e15, Eg: 1.1, ni: 1.5e10, mun: 1350, mup: 480 }; // silicon at 300 K (cm units)

/** Intrinsic carrier concentration ni = B·T^(3/2)·exp(−Eg / 2kT)  (#/cm³) */
export const ni = (T, { B = SI.B, Eg = SI.Eg } = {}) => B * T ** 1.5 * Math.exp(-Eg / (2 * K_EV * T));
/** Mass-action law n·p = ni²: minority concentration given the majority one. */
export const minority = (majority, n_i = SI.ni) => (n_i * n_i) / majority;
/** Conductivity σ = q(µn·n + µp·p)  (S/cm) */
export const sigma = (n, p, mun = SI.mun, mup = SI.mup) => Q * (mun * n + mup * p);
/** Built-in potential V0 = VT ln(Na·Nd / ni²) */
export const builtIn = (Na, Nd, n_i = SI.ni, vt = VT) => vt * Math.log((Na * Nd) / (n_i * n_i));
/** Shockley diode equation and its inverse; small-signal resistance rd = VT / ID. */
export const diodeI = (V, Is, vt = VT) => Is * (Math.exp(V / vt) - 1);
export const diodeV = (I, Is, vt = VT) => vt * Math.log(I / Is + 1);
export const rd = (ID, vt = VT) => vt / ID;
/** Peak-to-peak ripple of a capacitor-filtered rectifier: Vr ≈ Vp / (f·R·C), halved for full-wave. */
export const ripple = (Vp, f, R, C, full = false) => Vp / ((full ? 2 : 1) * f * R * C);
/** Zener shunt regulator: current through the series resistor and through the Zener. */
export const zener = ({ Vin, Vz, R, IL = 0 }) => { const IR = (Vin - Vz) / R; return { IR, IZ: IR - IL }; };
/** BJT gains and small-signal parameters. */
export const alpha = (beta) => beta / (beta + 1);
export const betaOf = (a) => a / (1 - a);
export const gm = (IC, vt = VT) => IC / vt;
export const rpi = (beta, g) => beta / g;
export const ro = (VA, IC) => VA / IC;
/** Fixed (base-resistor) bias. */
export const fixedBias = ({ VCC, RB, RC, beta, VBE = 0.7 }) => { const IB = (VCC - VBE) / RB, IC = beta * IB; return { IB, IC, VCE: VCC - IC * RC }; };
/** Voltage-divider bias with emitter resistor (base current neglected). */
export const dividerBias = ({ VCC, R1, R2, RC, RE, VBE = 0.7 }) => { const VB = (VCC * R2) / (R1 + R2), IE = (VB - VBE) / RE; return { VB, IE, IC: IE, VCE: VCC - IE * (RC + RE) }; };
/** Common-emitter voltage gain, with optional emitter degeneration: Av = −RC / (1/gm + RE). */
export const ceGain = (g, RC, RE = 0) => -RC / (1 / g + RE);
/** JFET (Shockley's equation, n-channel, VP < 0): ID = IDSS(1 − VGS/VP)²; gm = (2·IDSS/|VP|)(1 − VGS/VP). */
export const jfetID = (VGS, IDSS, VP) => (VGS <= VP ? 0 : IDSS * (1 - VGS / VP) ** 2);
export const jfetGm = (VGS, IDSS, VP) => ((2 * IDSS) / Math.abs(VP)) * (1 - VGS / VP);
/** E-MOSFET in saturation: ID = k(VGS − VT)², or ½µnCox(W/L)(VGS − VTH)². Triode on-resistance. */
export const mosID = (VGS, VTH, k) => (VGS <= VTH ? 0 : k * (VGS - VTH) ** 2);
export const mosSat = (muCox, WL, VGS, VTH) => (VGS <= VTH ? 0 : 0.5 * muCox * WL * (VGS - VTH) ** 2);
export const mosRon = (muCox, WL, VGS, VTH) => 1 / (muCox * WL * (VGS - VTH));
export const mosGm = (ID, VGS, VTH) => (2 * ID) / (VGS - VTH);
/** Op-amp closed-loop gains (ideal), and the effect of a finite open-loop gain A0. */
export const nonInverting = (R1, R2) => 1 + R1 / R2;     // R1 from output to −input, R2 from −input to ground
export const inverting = (RF, R1) => -RF / R1;
export const finiteGain = (G, A0) => G / (1 + G / A0);
export const adder = (RF, pairs) => -RF * pairs.reduce((a, [V, R]) => a + V / R, 0);
/** Solar cell open-circuit voltage; photodetector cut-off wavelength; air mass; surface reflection. */
export const solarVoc = (IL, Is, vt = VT) => vt * Math.log(IL / Is + 1);
export const cutoffUm = (Eg) => 1.24 / Eg;
export const airMass = (phiDeg) => 1 / Math.cos((phiDeg * Math.PI) / 180);
export const reflectance = (n1, n2) => ((n2 - n1) / (n2 + n1)) ** 2;
/** UJT: intrinsic stand-off ratio and peak-point voltage VP = η·VBB + VD. */
export const eta = (RB1, RB2) => RB1 / (RB1 + RB2);
export const ujtVp = (et, VBB, VD = 0.7) => et * VBB + VD;
