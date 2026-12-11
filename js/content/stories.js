// Story introductions for each world: a short narrative hook shown ABOVE the world's academic description (its blurb).
// Every story is about the world's real topics only (see each world's blurb); the setting is the island it sits on.
// A world without an entry simply shows its academic description.

export const STORIES = {
  // ---- MATH 251 Differential Equations ----
  w1: 'The villagers of Basics Village need your help understanding the ancient language of change. Beyond the shoreline, every movement and every unfolding event tells a mathematical story. Your journey begins at the Town Hall, where you will uncover the foundations of differential equations.',
  w2: 'At Condition Crossroads, every road looks the same: an equation has infinitely many solutions, and travellers keep taking the wrong one. A single starting point, or a value at each end of the road, is the signpost that picks out the one path you need.',
  w3: 'In the Form Forge, engineers hammer real problems into first-order equations. Learn the shapes the smiths use, standard form and differential form, before you carry them up into the Method Highlands.',
  w4: 'The paths through Substitution Swamp are tangled: x and y cling to each other. Separate them where you can, and where you cannot, a clever change of variable such as $y = vx$ clears the way.',
  w5: 'The guardians of Integrating Factor Tower open its gates only for those who carry the magic multiplier $\\mu$. Master linear and Bernoulli equations here, and the partial derivatives that serve as your key to the fortress beyond.',
  w6: 'Exact Fortress admits only perfect expressions: $M\\,dx + N\\,dy$ must be the exact differential of a hidden function. Test every equation at the gate, recover the function inside, and learn the trick that makes an inexact equation exact.',
  w7: 'The harbour lights of Application City run on circuits, cooling cups and swinging springs. Here differential equations stop being symbols and start predicting currents, temperatures and how fast vibrations die down.',
  w8: 'Echoes ring through Characteristic Canyon: shout $e^{rt}$ and the walls answer with a polynomial. Solve it, read its roots, and every second-order homogeneous equation in the canyon gives up its solution.',
  w9: 'Out on Particular Plains, every equation is pushed by an outside force. The homogeneous solution is only half the map; guess the missing particular piece, or build it by varying parameters, to complete it.',
  w10: 'At System Station, several unknowns travel on the same train and every one affects the others. Write the whole system as $X\' = AX$ and let eigenvalues and eigenvectors set the timetable.',
  w11: 'The Final Frontier: forced systems of equations, and then the guardian of the summit, who tests everything you have learned in one battle.',
  // ---- COE 253 Discrete Structures ----
  d1: 'On Logic Lagoon, every message is either true or false, and the islanders build them with and, or, not and if-then. Learn their grammar and their truth tables: every proof, program and circuit is written in it.',
  d2: 'The Equivalence Express runs on the laws of logic: swap one statement for an equivalent one and the train never leaves the track. Learn to spot the passengers who argue validly, and the fallacies that derail a journey.',
  d3: 'Miners in Quantifier Quarry dig with two tools, "for all" and "there exists". Use them to turn sentences about variables into statements, and to negate them without cracking the stone.',
  d4: 'The climb up Proof Peaks has three routes: straight up, by the contrapositive, or by contradiction. Choose a route, know exactly what you may assume and what you must show, and reach the summit.',
  d5: 'Set Savanna is where everything in mathematics is gathered into herds: sets. Combine them, count them, list every possible subset and split them into partitions.',
  d6: 'Along Relation Ridge, pairs of things are roped together. Learn the four properties that decide how a relation behaves; they hold up databases, graphs and orderings.',
  d7: 'At Function Falls, every input flows to exactly one output. Test whether a function is one-to-one, onto or both, chain functions together, and find the way back upstream with an inverse.',
  d8: 'Induction Island is lined with dominoes: sequences, recurrences and Σ-sums. Prove the first one falls and that each one topples the next, and the whole line falls in order.',
  d9: 'In Asymptote Alley, algorithms race on ever larger inputs. Big O, Omega and Theta tell you who wins in the long run, whatever machine they run on.',
  // ---- COE 281 C Programming ----
  c1: 'Welcome to Code Camp, at the edge of Computer Village. Before you write a line, find out what programming really is, how your words become something a CPU can run, and how engineers plan their attack on a problem.',
  c2: 'In the village square, your first real C program is waiting to speak. Understand it line by line, then make it print exactly what you want.',
  c3: 'Every house in Variable Village is a box in memory, holding a number, a character or a decimal. Learn which box fits which value, and what happens when a value moves house.',
  c4: 'In the Operator Arena of the Coding Laboratory, values calculate, compare and combine. Learn every operator in the slides and the exact order in which C applies them.',
  c5: 'I/O Port is where your program talks to the outside world. Print precisely what you mean, and read what the user types without falling into the classic bugs.',
  c6: 'At Decision Junction in the Robot Factory, programs must choose their track. if, else if and switch set the points, and a few well-known traps are waiting on the rails.',
  c7: 'The machines around Loop Lagoon repeat their work tirelessly: while, do-while and for, even loops within loops. Learn to repeat the work without repeating the code.',
  c8: 'Deep in the Debugging Forest, the Function Factory builds named machines: parameters go in, a value comes out. Learn about scope, static variables and functions that call themselves.',
  c9: 'Array Avenue stores a whole class of values side by side under one name. Walk along it with a loop and visit every house in order, without stepping past the end.',
  c10: 'At Pointer Peak in the Programming Castle, every box has an address. Pointers hold those addresses, which is how a function can reach out and change your variables.',
  c11: 'At the top of the castle, String Summit keeps C\'s text: character arrays ending in a hidden \\0. Use the string.h toolbox and read input safely.',
  // ---- EE 271 Semiconductor Devices ----
  e1: 'Inside the Silicon Foundry, pure silicon is a poor conductor. Discover band gaps, electrons and holes, and how a pinch of doping turns it into the raw material of every device.',
  e2: 'In Junction Forge, carriers drift in an electric field and diffuse from crowded places to empty ones. Then p-type meets n-type, and the PN junction is born.',
  e3: 'Diode Delta is where current learns to flow one way. Build rectifiers, limiters, filters and Zener regulators, and put your first circuit on the breadboard.',
  e4: 'At the foot of Transistor Towers, a tiny base current steers a large collector current. Meet the bipolar junction transistor and learn how it works.',
  e5: 'In the Amplifier Arsenal, a transistor is only useful when it is held steady. Bias the BJT at a stable Q-point, then turn small signals into large ones with common-emitter and common-base amplifiers.',
  e6: 'In Channel Canyon, a gate voltage squeezes a channel until it nearly closes. Follow the JFET through Shockley\'s equation all the way to pinch-off.',
  e7: 'MOSFET Metropolis is built from the transistor inside every chip. Learn its triode and saturation regions, depletion and enhancement types, and how NMOS and PMOS pair up as CMOS.',
  e8: 'From the Op-Amp Observatory, a difference amplifier with enormous gain is tamed by feedback. Use it to build precise gains, integrators and more.',
  e9: 'In the Photon Fields, two-terminal devices respond to light and heat: Schottky diodes, solar cells, photodetectors and thermistors.',
  e10: 'Thyristor Citadel guards the power lines with four-layer switches: the SCR, TRIAC and DIAC, the UJT that triggers them, and the IGBT.',
};
