export interface PhetSim {
  slug: string;
  title: string;
  subject: "Physics" | "Chemistry" | "Math";
  summary: string;
  keywords: string[];
}

export const PHET_CATALOG: PhetSim[] = [
  {
    slug: "projectile-motion",
    title: "Projectile Motion",
    subject: "Physics",
    summary: "Fire projectiles with live velocity & acceleration vectors, angles, and drag.",
    keywords: ["projectile", "apex", "trajectory", "parabola", "cannon", "kinematics", "launch angle"],
  },
  {
    slug: "forces-and-motion-basics",
    title: "Forces & Motion: Basics",
    subject: "Physics",
    summary: "Test balanced vs. unbalanced forces, friction, mass, and Newton's laws.",
    keywords: ["newton", "net force", "friction", "inertia", "f=ma", "balanced force", "acceleration"],
  },
  {
    slug: "energy-skate-park",
    title: "Energy Skate Park",
    subject: "Physics",
    summary: "Watch kinetic, potential, and thermal energy trade off in real time.",
    keywords: ["kinetic energy", "potential energy", "conservation of energy", "mechanical energy", "skate"],
  },
  {
    slug: "ohms-law",
    title: "Ohm's Law",
    subject: "Physics",
    summary: "Adjust voltage and resistance to see current respond live (V = IR).",
    keywords: ["ohm", "voltage", "resistance", "current", "v=ir", "resistor"],
  },
  {
    slug: "circuit-construction-kit-dc",
    title: "Circuit Construction Kit: DC",
    subject: "Physics",
    summary: "Build real series & parallel DC circuits with bulbs, batteries, and ammeters.",
    keywords: ["circuit", "series", "parallel", "kirchhoff", "battery", "ammeter", "voltmeter", "bulb"],
  },
  {
    slug: "charges-and-fields",
    title: "Charges & Electric Fields",
    subject: "Physics",
    summary: "Place point charges and inspect electric field lines and equipotential surfaces.",
    keywords: ["electric field", "coulomb", "charge", "electrostatic", "potential", "dipole"],
  },
  {
    slug: "faradays-law",
    title: "Faraday's Law",
    subject: "Physics",
    summary: "Move a magnet through coils to induce voltage and understand magnetic flux.",
    keywords: ["faraday", "magnetic flux", "induction", "electromagnet", "coil", "lenz"],
  },
  {
    slug: "gravity-and-orbits",
    title: "Gravity & Orbits",
    subject: "Physics",
    summary: "Change planet mass and velocity to see why orbits curve instead of falling straight in.",
    keywords: ["orbit", "gravity", "kepler", "satellite", "centripetal", "gravitational"],
  },
  {
    slug: "hookes-law",
    title: "Hooke's Law",
    subject: "Physics",
    summary: "Stretch springs in series and parallel to explore spring constant k and elastic energy.",
    keywords: ["hooke", "spring", "elastic", "restoring force", "stiffness"],
  },
  {
    slug: "pendulum-lab",
    title: "Pendulum Lab",
    subject: "Physics",
    summary: "Test whether mass or string length controls simple harmonic period.",
    keywords: ["pendulum", "harmonic", "oscillation", "period", "frequency"],
  },
  {
    slug: "wave-on-a-string",
    title: "Wave on a String",
    subject: "Physics",
    summary: "Manipulate frequency, amplitude, tension, and damping on transverse waves.",
    keywords: ["wave", "wavelength", "amplitude", "frequency", "standing wave", "transverse"],
  },
  {
    slug: "wave-interference",
    title: "Wave Interference",
    subject: "Physics",
    summary: "Explore constructive/destructive interference and double-slit diffraction.",
    keywords: ["interference", "diffraction", "double slit", "sound wave", "constructive", "destructive"],
  },
  {
    slug: "geometric-optics",
    title: "Geometric Optics",
    subject: "Physics",
    summary: "Trace rays through convex/concave lenses and curved mirrors.",
    keywords: ["optics", "lens", "mirror", "focal length", "refraction", "real image", "virtual image"],
  },
  {
    slug: "states-of-matter",
    title: "States of Matter",
    subject: "Chemistry",
    summary: "Heat, cool, and compress atoms to watch solid, liquid, and gas phases shift.",
    keywords: ["states of matter", "phase change", "solid", "liquid", "gas", "boiling", "melting"],
  },
  {
    slug: "gas-properties",
    title: "Gas Properties",
    subject: "Chemistry",
    summary: "Pump particles into a chamber to see PV = nRT pressure, volume, and temperature live.",
    keywords: ["ideal gas", "boyle", "charles", "pressure", "pv=nrt", "thermodynamics", "kinetic theory"],
  },
  {
    slug: "balancing-chemical-equations",
    title: "Balancing Chemical Equations",
    subject: "Chemistry",
    summary: "Balance stoichiometric coefficients with visual molecule scales.",
    keywords: ["stoichiometry", "balance equation", "chemical equation", "reactant", "product", "conservation of mass"],
  },
  {
    slug: "ph-scale",
    title: "pH Scale",
    subject: "Chemistry",
    summary: "Dilute acids and bases and inspect logarithmic H₃O⁺ / OH⁻ concentrations.",
    keywords: ["ph", "acid", "base", "alkali", "hydroxide", "hydronium", "dilution", "logarithmic"],
  },
  {
    slug: "build-an-atom",
    title: "Build an Atom",
    subject: "Chemistry",
    summary: "Add protons, neutrons, and electrons to see element identity, charge, and isotopes.",
    keywords: ["atom", "proton", "neutron", "electron", "isotope", "ion", "atomic number", "mass number"],
  },
  {
    slug: "graphing-quadratics",
    title: "Graphing Quadratics",
    subject: "Math",
    summary: "Adjust vertex, standard, and focus-directrix forms of a parabola live.",
    keywords: ["quadratic", "parabola", "vertex", "discriminant", "roots", "ax^2"],
  },
  {
    slug: "plinko-probability",
    title: "Plinko Probability",
    subject: "Math",
    summary: "Drop balls through pegs to see binomial distributions emerge from random trials.",
    keywords: ["binomial", "normal distribution", "histogram", "standard deviation", "plinko", "variance"],
  },
];

export function getPhetBySlug(slug?: string | null): PhetSim | null {
  if (!slug) return null;
  return PHET_CATALOG.find((s) => s.slug === slug) ?? null;
}

const VERIFIED_PHET_URLS: Record<string, string> = {
  "projectile-motion": "https://phet.colorado.edu/sims/html/projectile-motion/latest/projectile-motion_all.html?locale=en",
  "forces-and-motion-basics": "https://phet.colorado.edu/sims/html/forces-and-motion-basics/latest/forces-and-motion-basics_all.html?locale=en",
  "energy-skate-park": "https://phet.colorado.edu/sims/html/energy-skate-park/latest/energy-skate-park_all.html?locale=en",
  "ohms-law": "https://phet.colorado.edu/sims/html/ohms-law/latest/ohms-law_all.html?locale=en",
  "circuit-construction-kit-dc": "https://phet.colorado.edu/sims/html/circuit-construction-kit-dc/latest/circuit-construction-kit-dc_all.html?locale=en",
  "charges-and-fields": "https://phet.colorado.edu/sims/html/charges-and-fields/latest/charges-and-fields_all.html?locale=en",
  "faradays-law": "https://phet.colorado.edu/sims/html/faradays-law/latest/faradays-law_all.html?locale=en",
  "gravity-and-orbits": "https://phet.colorado.edu/sims/html/gravity-and-orbits/latest/gravity-and-orbits_all.html?locale=en",
  "hookes-law": "https://phet.colorado.edu/sims/html/hookes-law/latest/hookes-law_all.html?locale=en",
  "pendulum-lab": "https://phet.colorado.edu/sims/html/pendulum-lab/latest/pendulum-lab_all.html?locale=en",
  "wave-on-a-string": "https://phet.colorado.edu/sims/html/wave-on-a-string/latest/wave-on-a-string_all.html?locale=en",
  "wave-interference": "https://phet.colorado.edu/sims/html/wave-interference/latest/wave-interference_all.html?locale=en",
  "geometric-optics": "https://phet.colorado.edu/sims/html/geometric-optics/latest/geometric-optics_all.html?locale=en",
  "states-of-matter": "https://phet.colorado.edu/sims/html/states-of-matter/latest/states-of-matter_all.html?locale=en",
  "gas-properties": "https://phet.colorado.edu/sims/html/gas-properties/latest/gas-properties_all.html?locale=en",
  "balancing-chemical-equations": "https://phet.colorado.edu/sims/html/balancing-chemical-equations/latest/balancing-chemical-equations_all.html?locale=en",
  "ph-scale": "https://phet.colorado.edu/sims/html/ph-scale/latest/ph-scale_all.html?locale=en",
  "build-an-atom": "https://phet.colorado.edu/sims/html/build-an-atom/latest/build-an-atom_all.html?locale=en",
  "graphing-quadratics": "https://phet.colorado.edu/sims/html/graphing-quadratics/latest/graphing-quadratics_all.html?locale=en",
  "plinko-probability": "https://phet.colorado.edu/sims/html/plinko-probability/latest/plinko-probability_all.html?locale=en"
};

export function getPhetEmbedUrl(slug: string): string {
  return VERIFIED_PHET_URLS[slug] ?? `https://phet.colorado.edu/sims/html/${slug}/latest/${slug}_all.html?locale=en`;
}

/** Whole words only (with an optional plural), so "addition" never matches "ion" nor "graph" "ph". */
const hasKeyword = (text: string, kw: string): boolean =>
  new RegExp(`(?<![a-z0-9])${kw.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?:s|es)?(?![a-z0-9])`).test(text);

/** Everyday words that also name a lab topic ("base case", "product rule"): never enough on their own. */
const AMBIGUOUS = new Set([
  "base", "product", "current", "resistance", "period", "series", "parallel", "charge",
  "potential", "spring", "solid", "gas", "pressure", "constructive", "destructive", "mirror",
]);

export function matchPhetFromText(text: string): PhetSim | null {
  const lower = text.toLowerCase();
  let best: { sim: PhetSim; score: number } | null = null;
  for (const sim of PHET_CATALOG) {
    let score = 0;
    for (const kw of sim.keywords) {
      if (hasKeyword(lower, kw)) score += AMBIGUOUS.has(kw) ? 0.5 : kw.includes(" ") ? 2 : 1;
    }
    if (score >= 1 && (!best || score > best.score)) {
      best = { sim, score };
    }
  }
  return best?.sim ?? null;
}
