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

export function getPhetEmbedUrl(slug: string): string {
  return `[https://phet.colorado.edu/sims/html/$](https://phet.colorado.edu/sims/html/$){slug}/latest/${slug}_en.html`;
}

export function matchPhetFromText(text: string): PhetSim | null {
  const lower = text.toLowerCase();
  let best: { sim: PhetSim; score: number } | null = null;
  for (const sim of PHET_CATALOG) {
    let score = 0;
    for (const kw of sim.keywords) {
      if (lower.includes(kw)) score += kw.includes(" ") ? 2 : 1;
    }
    if (score > 0 && (!best || score > best.score)) {
      best = { sim, score };
    }
  }
  return best?.sim ?? null;
}
