// WORLD 3 — Form Forge: first-order ODEs, engineering models, standard form & differential form.
// Aligned to MATH 251 Lecture Two (slides 9–30): FODEs, FODEs in Engineering, Forms of FODEs.
const r = String.raw;
const cooling = (p, t) => p.Tm + (p.T0 - p.Tm) * Math.exp(-p.k * t);

export default {
  id: 'w3',
  num: 3,
  name: 'Form Forge',
  icon: '⚒️',
  color: '#f59e0b',
  blurb: 'First-order ODEs: where they come from in engineering, and how to write them in standard and differential form.',
  source: 'Lecture Two: FODEs, FODEs in Engineering, Forms of FODEs',
  levels: [
    {
      id: 'w3-1', type: 'quest', title: 'Meet First-Order ODEs', desc: 'Only y′ allowed.',
      steps: [
        { type: 'learn', html: r`<h3>First-order differential equations</h3>
          <p>A <b>first-order DE</b> contains only the <b>first derivative</b> of the unknown function.</p>
          <p>General form (from the slides):</p>
          $$F\!\left(t,\ y,\ \frac{dy}{dt}\right) = G(t)$$
          <p>Examples from the slides:</p>
          $$\frac{dy}{dt} - 5t = 0 \qquad \frac{dy}{dt} - 4ty = t^3e^t$$` },
        { type: 'sort', q: 'First order or not?', buckets: ['1st order', 'Not 1st order'],
          items: [[r`$\frac{dy}{dt} - 5t = 0$`, 0], [r`$\frac{dy}{dt} - 4ty = t^3e^t$`, 0], [r`$y'' + y = 0$`, 1], [r`$\frac{dy}{dt} + \frac{1}{y}e^{y^2+3t} = 0$`, 0], [r`$(y')^2 + y = t$`, 0], [r`$y''' = t$`, 1]],
          explain: r`$(y')^2 + y = t$ is still 1st order: the highest derivative is $y'$, even though it is squared (that just makes it nonlinear).` },
      ],
    },
    {
      id: 'w3-2', type: 'quest', title: 'Modelling Lab', desc: 'The 5 engineering models from the slides.',
      steps: [
        { type: 'learn', html: r`<h3>Where do first-order ODEs come from?</h3>
          <table class="models">
          <tr><td>🌡️ Newton's cooling</td><td>$\frac{dT}{dt} = -k(T - T_m)$</td></tr>
          <tr><td>⚡ LR circuit</td><td>$L\frac{di}{dt} + Ri = E(t)$</td></tr>
          <tr><td>🦠 Growth/decay</td><td>$\frac{dN}{dt} = kN$</td></tr>
          <tr><td>🧂 Mixture tank</td><td>$\frac{dQ}{dt} = be - f\frac{Q}{V_0 + et - ft}$</td></tr>
          <tr><td>🪂 Falling object</td><td>$m\frac{dv}{dt} = mg - kv$</td></tr></table>
          <p>Every model has the same idea: <b>rate of change = (what comes in) − (what goes out)</b>.</p>` },
        { type: 'mcq', q: 'A cup of hot tea is left on a table in a 25 °C room. Which model applies?', options: [r`$\frac{dT}{dt} = -k(T - T_m)$`, r`$\frac{dN}{dt} = kN$`, r`$L\frac{di}{dt} + Ri = E(t)$`, r`$m\frac{dv}{dt} = mg - kv$`], answer: 0, explain: r`Newton's law of cooling: the rate of temperature change is proportional to the difference $T - T_m$.` },
        { type: 'mcq', q: 'A bacteria culture doubles regularly. Its rate of growth is proportional to the population. Which model applies?', options: [r`$\frac{dT}{dt} = -k(T - T_m)$`, r`$\frac{dN}{dt} = kN$`, r`$\frac{dQ}{dt} = be - f\frac{Q}{V}$`, r`$L\frac{di}{dt} + Ri = E$`], answer: 1, explain: r`Growth/decay: $\frac{dN}{dt} = kN$, with $k > 0$ for growth and $k < 0$ for decay.` },
        { type: 'mcq', q: r`In the LR circuit $L\frac{di}{dt} + Ri = E(t)$, the term $Ri$ is…`, options: ['the voltage drop across the resistor', 'the voltage drop across the inductor', 'the applied voltage', 'the current'], answer: 0, explain: r`Kirchhoff's 2nd law: $L\frac{di}{dt}$ (inductor) + $Ri$ (resistor) = $E(t)$ (impressed voltage).` },
        { type: 'learn', html: r`<h3>🧂 Mixture tank, step by step</h3>
          <p>Salt <b>in</b> = (concentration in) × (flow in) $= b\cdot e$ lb/min</p>
          <p>Salt <b>out</b> = (concentration in tank) × (flow out) $= \frac{Q}{V_0 + et - ft}\cdot f$</p>
          $$\frac{dQ}{dt} = be - f\frac{Q}{V_0 + et - ft}$$` },
        { type: 'input', q: r`A tank holds 100 gal of brine. Brine with 2 lb/gal of salt flows in at 5 gal/min, and the mixture flows out at 5 gal/min. Write $\frac{dQ}{dt}$ in terms of $Q$.`, prefix: r`$\frac{dQ}{dt} =$`,
          expr: '10 - Q/20', vars: ['Q'], ranges: { Q: [0, 50] }, show: r`$10 - \frac{Q}{20}$`,
          hint: r`$b = 2,\ e = 5,\ f = 5,\ V_0 = 100$. Since $e = f$, the volume stays at 100.`, explain: r`$be = 10$ and $f\frac{Q}{100} = \frac{Q}{20}$, so $\frac{dQ}{dt} = 10 - \frac{Q}{20}$.` },
        { type: 'learn', html: r`<h3>🪂 Falling object</h3>
          <p>Net force = gravity − air resistance: $F = mg - kv$. Newton's 2nd law gives $F = m\frac{dv}{dt}$, so</p>
          $$m\frac{dv}{dt} = mg - kv$$
          <p>The <b>terminal velocity</b> is reached when the speed stops changing: $\frac{dv}{dt} = 0$.</p>` },
        { type: 'input', q: r`A 70 kg skydiver ($g = 9.8$, $k = 14$ kg/s) falls. Find the terminal velocity in m/s.`, prefix: r`$v_T =$`, num: 49, tol: 0.05, show: '49 m/s',
          hint: r`Set $\frac{dv}{dt} = 0$: $\;0 = mg - kv \Rightarrow v = \frac{mg}{k}$.`, explain: r`$v_T = \frac{70 \times 9.8}{14} = 49$ m/s (about 176 km/h).` },
      ],
    },
    {
      id: 'w3-3', type: 'quest', title: 'Standard Form', desc: 'Get y′ alone on the left.',
      steps: [
        { type: 'learn', html: r`<h3>Standard form</h3>
          $$y' = f(t, y)$$
          <p>The derivative appears <b>only on the left</b>. To get there, solve algebraically for $y'$.</p>
          <p><em>Slide example (a):</em> $(t - y)\,dt + y^2\,dy = 0$</p>
          <p>$y^2\,dy = (y - t)\,dt \;\Rightarrow\; \frac{dy}{dt} = \frac{y - t}{y^2}$, so $f(t,y) = \frac{y-t}{y^2}$.</p>` },
        { type: 'input', q: r`Write $\;e^t y' + e^{2t}y = \sin t\;$ in standard form.`, prefix: r`$y' =$`, expr: 'exp(-t)*sin(t) - exp(t)*y', vars: ['t', 'y'], show: r`$e^{-t}\sin t - e^{t}y$`,
          hint: r`Move $e^{2t}y$ to the right, then divide everything by $e^t$.`, explain: r`$y' = \frac{\sin t - e^{2t}y}{e^t} = e^{-t}\sin t - e^{t}y$` },
        { type: 'input', q: r`Write $\;e^{(y' + y)} = t\;$ in standard form.`, prefix: r`$y' =$`, expr: 'ln(t) - y', vars: ['t', 'y'], show: r`$\ln t - y$`,
          hint: r`Take $\ln$ of both sides first.`, explain: r`$y' + y = \ln t \Rightarrow y' = \ln t - y$` },
        { type: 'mcq', q: r`<em>Slide example (b):</em> can $\;t\,y' + \cos(y' + y) = 1\;$ be written in standard form?`, options: ['Yes', r`No, $y'$ cannot be isolated algebraically`], answer: 1,
          explain: r`$y'$ appears both outside and inside the cosine, so it cannot be isolated. <b>Not every</b> FODE has a standard form.` },
      ],
    },
    {
      id: 'w3-4', type: 'puzzle', title: 'Differential Form', desc: 'M dt + N dy = 0',
      problem: r`Differential form: $\;M(t,y)\,dt + N(t,y)\,dy = 0$, equivalent to $\frac{dy}{dt} = \frac{M}{-N}$.`,
      steps: [
        { type: 'learn', html: r`<h3>From standard form to differential form</h3>
          <p>If $\frac{dy}{dt} = \frac{M(t,y)}{-N(t,y)}$, cross-multiply to get</p>
          $$M(t,y)\,dt + N(t,y)\,dy = 0$$
          <p>$M$ is the coefficient of $dt$, and $N$ is the coefficient of $dy$.</p>
          <p><em>Slide example (b):</em> $y(yy' - 1) = t \Rightarrow y' = \frac{t + y}{y^2}$. Take $M = t + y$ and $N = -y^2$:</p>
          $$(t + y)\,dt - y^2\,dy = 0$$
          <p class="tip">💡 Exam form: this is the form you need for <b>Exact equations</b>, coming soon in World 6.</p>` },
        { type: 'mcq', q: r`In $\;(ty + 3)\,dt + (2t - y^2 + 1)\,dy = 0$, what is $N(t,y)$?`, options: [r`$2t - y^2 + 1$`, r`$ty + 3$`, r`$-(2t - y^2 + 1)$`, r`$dy$`], answer: 0, explain: r`$N$ is the coefficient of $dy$: $N = 2t - y^2 + 1$, and $M = ty + 3$.`, trail: r`$M = ty + 3,\ N = 2t - y^2 + 1$` },
        { type: 'mn', q: r`Exercise 1a: write $\;\frac{dy}{dt} = \frac{y^2}{t + y}\;$ in differential form.`, f: 'y^2/(t+y)', vars: ['t', 'y'], show: r`$y^2\,dt - (t + y)\,dy = 0$`,
          hint: r`Choose $M = y^2$ and $-N = t + y$.`, explain: r`$M = y^2,\ N = -(t + y)$, which gives $y^2\,dt - (t + y)\,dy = 0$. (Multiplying both by $-1$ is also correct.)`, trail: r`$y^2\,dt - (t+y)\,dy = 0$` },
        { type: 'mn', q: r`Exercise 1b: write $\;y(y^2y' - 2) = \sin t\;$ in differential form.`, f: '(sin(t)+2*y)/y^3', vars: ['t', 'y'], show: r`$(\sin t + 2y)\,dt - y^3\,dy = 0$`,
          hint: r`Expand: $y^3y' - 2y = \sin t$, so $y' = \frac{\sin t + 2y}{y^3}$.`, explain: r`$M = \sin t + 2y,\ N = -y^3$`, trail: r`$(\sin t + 2y)\,dt - y^3\,dy = 0$` },
        { type: 'input', q: r`Exercise 1c (in reverse): write $\;ty^3\,dt + (y + 1)e^{-t}\,dy = 0\;$ in <b>standard</b> form.`, prefix: r`$y' =$`, expr: '-t*y^3*exp(t)/(y+1)', vars: ['t', 'y'], show: r`$-\frac{ty^3e^{t}}{y + 1}$`,
          hint: r`$\frac{dy}{dt} = \frac{M}{-N} = \frac{ty^3}{-(y+1)e^{-t}}$. Note $\frac{1}{e^{-t}} = e^t$.`, explain: r`$y' = -\frac{ty^3e^{t}}{y+1}$`, trail: r`$y' = -\frac{ty^3e^t}{y+1}$` },
      ],
    },
    {
      id: 'w3-5', type: 'sim', title: "Newton's Cooling Lab", desc: 'Play with k, Tₘ and T₀ and watch the curve.',
      steps: [
        { type: 'learn', html: r`<h3>🌡️ The solution of the cooling equation</h3>
          <p>You will learn to <b>derive</b> this in Separation Swamp (World 4). For now, explore it:</p>
          $$T(t) = T_m + (T_0 - T_m)e^{-kt}$$
          <ul><li>$T_0$: starting temperature</li><li>$T_m$: room (medium) temperature</li><li>$k$: how fast heat escapes (bigger $k$ means faster cooling)</li></ul>` },
        { type: 'sim', model: 'cooling', q: r`☕ Coffee at 90 °C in a 25 °C room. Adjust $k$ so the coffee is at <b>40 °C after 20 minutes</b> (±1 °C).`,
          params: { T0: 90, Tm: 25, k: 0.02 }, controls: { k: [0.005, 0.2, 0.001] }, target: { t: 20, T: 40 },
          check: (p) => Math.abs(cooling(p, 20) - 40) <= 1,
          hint: 'The curve is above the target? Increase k so it cools faster.',
          explain: r`Exact answer: $40 = 25 + 65e^{-20k} \Rightarrow k = \frac{\ln(65/15)}{20} \approx 0.0733$ per minute.` },
        { type: 'sim', model: 'cooling', q: r`🥤 A cold drink at 5 °C warms up with $k = 0.05$. Adjust the <b>room temperature</b> $T_m$ so the drink reaches <b>20 °C at t = 30 min</b> (±1 °C).`,
          params: { T0: 5, Tm: 10, k: 0.05 }, controls: { Tm: [0, 40, 0.5] }, target: { t: 30, T: 20 },
          check: (p) => Math.abs(cooling(p, 30) - 20) <= 1,
          hint: 'A hotter room makes the drink warm faster.',
          explain: r`The same law works for <b>heating</b>! $20 = T_m + (5 - T_m)e^{-1.5} \Rightarrow T_m \approx 24.3$ °C.` },
        { type: 'mcq', q: 'Why does every cooling curve flatten out as time passes?', options: [r`The rate $\frac{dT}{dt}$ is proportional to $T - T_m$, which shrinks as $T \to T_m$`, 'k decreases over time', 'The room heats up', 'Heat cannot leave after a while'], answer: 0,
          explain: r`As $T$ approaches $T_m$, the difference $T - T_m$ approaches 0, so the rate approaches 0. The curve approaches $T_m$ but never crosses it.` },
      ],
    },
    {
      id: 'w3-6', type: 'mission', title: 'Mission: CID Time of Death', desc: 'Forensics with Newton’s law of cooling.',
      steps: [
        { type: 'learn', html: r`<h3>🕵️ Case file #251</h3>
          <p>At <b>10:00 pm</b> a body is found in a room kept at <b>20 °C</b>. The pathologist measures its temperature:</p>
          <ul><li>10:00 pm: <b>30 °C</b></li><li>11:00 pm: <b>28 °C</b></li></ul>
          <p>Normal body temperature is <b>37 °C</b>. When did the person die?</p>
          <p>Let $t$ = hours since death. Newton's law gives $T = 20 + 17e^{-kt}$ (since $T_0 - T_m = 37 - 20$).</p>` },
        { type: 'input', q: r`Let $t_1$ be the time of discovery. Then $17e^{-kt_1} = 10$ and $17e^{-k(t_1+1)} = 8$. Divide the equations to find $k$ (per hour, 3 d.p.).`, prefix: r`$k =$`, num: Math.log(1.25), tol: 0.002, show: r`$\ln 1.25 \approx 0.223$`,
          hint: r`Dividing gives $\frac{8}{10} = e^{-k}$. Take $\ln$ of both sides.`, explain: r`$e^{-k} = 0.8 \Rightarrow k = \ln 1.25 \approx 0.223$ per hour.` },
        { type: 'input', q: r`Now solve $17e^{-kt_1} = 10$ for $t_1$ (in hours, 2 d.p.).`, prefix: r`$t_1 =$`, num: Math.log(1.7) / Math.log(1.25), tol: 0.03, show: r`$\frac{\ln 1.7}{\ln 1.25} \approx 2.38$ h`,
          hint: r`$e^{-kt_1} = \frac{10}{17} \Rightarrow t_1 = \frac{\ln(17/10)}{k}$`, explain: r`$t_1 = \frac{\ln 1.7}{0.2231} \approx 2.38$ hours, about 2 h 23 min.` },
        { type: 'mcq', q: 'So the estimated time of death is about…', options: ['7:37 pm', '8:23 pm', '7:00 pm', '9:37 pm'], answer: 0, explain: '10:00 pm − 2 h 23 min ≈ 7:37 pm. Case closed! 🕵️' },
        { type: 'learn', html: r`<h3>Where this is used</h3>`, career: [
          { role: 'Forensic pathologists & crime-scene investigators', text: 'Estimate the time of death from body temperature, exactly as you just did.' },
          { role: 'Food-safety & cold-chain engineers', text: 'Predict how fast fish, cocoa products or vaccines warm up during transport, and design cooling to keep them safe.' },
          { role: 'HVAC & building engineers', text: 'Size air-conditioning by modelling how rooms heat up and cool down.' },
          { role: 'Electronics / hardware engineers', text: 'Model how chips and phone batteries heat up, to design heat sinks and prevent overheating.' },
          { role: 'Small business (food vendors, bakers)', text: 'Know how long cooked food stays above the safe temperature, which cuts waste and keeps customers safe.' },
        ] },
      ],
    },
    {
      id: 'w3-boss', type: 'boss', title: 'BOSS: The Form Forger', desc: '3 hearts. 90 s per question.', hearts: 3, time: 90,
      steps: [
        { type: 'input', q: r`Standard form of $\;y' - 3t^2 y = 4$?`, prefix: r`$y' =$`, expr: '4+3*t^2*y', vars: ['t', 'y'], show: r`$3t^2y + 4$`, explain: r`Move $-3t^2y$ to the right: $y' = 3t^2y + 4$.` },
        { type: 'input', q: r`Standard form of $\;(2t + y)\,dt + t\,dy = 0$?`, prefix: r`$y' =$`, expr: '-(2*t+y)/t', vars: ['t', 'y'], show: r`$-\frac{2t + y}{t}$`, explain: r`$\frac{dy}{dt} = \frac{M}{-N} = \frac{2t + y}{-t}$` },
        { type: 'mn', q: r`Differential form of $\;y' = \frac{t^2}{y}$?`, f: 't^2/y', vars: ['t', 'y'], show: r`$t^2\,dt - y\,dy = 0$`, explain: r`$M = t^2,\ N = -y$` },
        { type: 'mcq', q: r`In the LR circuit $L\frac{di}{dt} + Ri = E(t)$, what is the standard form?`, options: [r`$\frac{di}{dt} = \frac{E(t) - Ri}{L}$`, r`$\frac{di}{dt} = E(t) - Ri$`, r`$\frac{di}{dt} = \frac{Ri - E(t)}{L}$`, r`$\frac{di}{dt} = \frac{L}{E - Ri}$`], answer: 0, explain: r`Subtract $Ri$ from both sides, then divide by $L$.` },
        { type: 'input', q: r`Tank: 200 L of water. Brine with 3 g/L of salt flows in at 4 L/min, and the mixture flows out at 4 L/min. $\frac{dQ}{dt} = ?$`, prefix: r`$\frac{dQ}{dt} =$`, expr: '12 - Q/50', vars: ['Q'], ranges: { Q: [0, 100] }, show: r`$12 - \frac{Q}{50}$`, explain: r`$be = 3 \cdot 4 = 12$, and $\frac{4Q}{200} = \frac{Q}{50}$.` },
        { type: 'input', q: r`Terminal velocity for $m = 80$ kg, $g = 9.8$, $k = 16$?`, prefix: r`$v_T =$`, num: 49, tol: 0.05, show: '49 m/s', explain: r`$v_T = \frac{mg}{k} = \frac{784}{16} = 49$ m/s` },
        { type: 'mcq', q: r`If $T_0 = 80$ °C and $T_m = 30$ °C, what does $T(t)$ approach as $t \to \infty$?`, options: ['0 °C', '30 °C', '80 °C', '55 °C'], answer: 1, explain: r`$e^{-kt} \to 0$, so $T \to T_m = 30$ °C.` },
      ],
    },
  ],
  flashcards: [
    { id: 'f3-1', front: 'First-order ODE', back: r`Contains only the first derivative: $F(t, y, y') = G(t)$.` },
    { id: 'f3-2', front: 'Standard form', back: r`$y' = f(t, y)$, with the derivative alone on the left.` },
    { id: 'f3-3', front: 'Differential form', back: r`$M(t,y)\,dt + N(t,y)\,dy = 0$, equivalent to $\frac{dy}{dt} = \frac{M}{-N}$.` },
    { id: 'f3-4', front: "Newton's law of cooling", back: r`$\frac{dT}{dt} = -k(T - T_m)$, with solution $T = T_m + (T_0 - T_m)e^{-kt}$.` },
    { id: 'f3-5', front: 'LR series circuit', back: r`$L\frac{di}{dt} + Ri = E(t)$ (Kirchhoff's 2nd law).` },
    { id: 'f3-6', front: 'Growth / decay', back: r`$\frac{dN}{dt} = kN$ ($k > 0$ growth, $k < 0$ decay).` },
    { id: 'f3-7', front: 'Mixture problem', back: r`$\frac{dQ}{dt} = be - f\frac{Q}{V_0 + et - ft}$, i.e. rate in − rate out.` },
    { id: 'f3-8', front: 'Falling object with drag', back: r`$m\frac{dv}{dt} = mg - kv$, with terminal velocity $v_T = \frac{mg}{k}$.` },
    { id: 'f3-9', front: 'Methods for solving FODEs (from the slides)', back: 'Integrating factor, Bernoulli, Separation of variables, Exact, Non-exact, Riccati.' },
  ],
};
