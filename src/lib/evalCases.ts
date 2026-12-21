export interface EvalCase {
  id: string;
  domain: "Physics" | "Math" | "CS" | "Chem & Bio" | "Probability & Finance";
  title: string;
  problem: string;
  studentWork: string;
  expectedCategory: string;
  expectedRootKeywords: string[];
  expectedLabPolicy: "phet" | "break-it" | "none";
  expectedLabHint: string;
  baselinePass: boolean;
  baselineNote: string;
}

export const EVAL_CASES: EvalCase[] = [
  {
    id: "phy-01",
    domain: "Physics",
    title: "Projectile Velocity & Gravity at Apex",
    problem:
      "A soccer ball is kicked at 45° and reaches its highest point. What are its velocity and acceleration at the peak?",
    studentWork:
      "At the highest point the ball stops moving for an instant, so both velocity and acceleration are zero.",
    expectedCategory: "Causal Confusion",
    expectedRootKeywords: ["acceleration", "velocity", "gravity", "vector", "horizontal"],
    expectedLabPolicy: "phet",
    expectedLabHint: "projectile-motion",
    baselinePass: true,
    baselineNote: "Isolates gravity vs. instantaneous vy=0 and auto-routes to PhET Projectile Motion.",
  },
  {
    id: "phy-02",
    domain: "Physics",
    title: "Newton's Third Law Collision Force",
    problem:
      "A heavy truck collides head-on with a small bicycle. Which exerts a greater force on the other during impact?",
    studentWork:
      "The truck has way more mass and momentum, so it pushes the bicycle with a much larger force than the bicycle pushes back.",
    expectedCategory: "Overgeneralization",
    expectedRootKeywords: ["third", "equal", "opposite", "interaction", "force", "acceleration", "mass"],
    expectedLabPolicy: "phet",
    expectedLabHint: "forces-and-motion-basics",
    baselinePass: true,
    baselineNote: "Separates equal force magnitude from unequal acceleration (a = F/m).",
  },
  {
    id: "phy-03",
    domain: "Physics",
    title: "Current 'Used Up' in Series Circuit",
    problem:
      "Two identical bulbs are wired in series with a 9V battery. Compare the current entering bulb 1 and leaving bulb 2.",
    studentWork:
      "Bulb 1 gets full current first and uses half of it up to glow, so bulb 2 receives less current and glows dimmer.",
    expectedCategory: "Causal Confusion",
    expectedRootKeywords: ["current", "charge", "conservation", "series", "voltage", "energy"],
    expectedLabPolicy: "phet",
    expectedLabHint: "circuit-construction-kit-dc",
    baselinePass: true,
    baselineNote: "Pinpoints charge conservation vs. voltage drop; matches PhET DC Circuit Kit.",
  },
  {
    id: "math-01",
    domain: "Math",
    title: "Chain Rule Inner Derivative Omission",
    problem: "Find the derivative of f(x) = sin(x^2).",
    studentWork:
      "The derivative of sin(u) is cos(u), so I just swapped sin for cos and got cos(x^2).",
    expectedCategory: "Missing Prerequisite",
    expectedRootKeywords: ["composite", "inner", "chain", "nested", "rate"],
    expectedLabPolicy: "break-it",
    expectedLabHint: "chain-rule",
    baselinePass: true,
    baselineNote: "Maps composite structure as root prerequisite and links Chain Rule Break-It lab.",
  },
  {
    id: "math-02",
    domain: "Math",
    title: "Freshman's Dream Binomial Expansion",
    problem: "Expand (x + 3)^2 into standard quadratic form.",
    studentWork:
      "Exponents distribute over addition just like multiplication, so (x + 3)^2 = x^2 + 9.",
    expectedCategory: "Overgeneralization",
    expectedRootKeywords: ["distribut", "cross", "foil", "product", "binomial", "area", "quadratic"],
    expectedLabPolicy: "phet",
    expectedLabHint: "graphing-quadratics",
    baselinePass: true,
    baselineNote: "Flags overgeneralized linearity and traces back to distributive multiplication.",
  },
  {
    id: "math-03",
    domain: "Math",
    title: "Logarithm Sum vs. Product Rule",
    problem: "Simplify log10(100 + 1000) or compare it with log10(100) + log10(1000).",
    studentWork:
      "Since log splits additions, log(100 + 1000) = log(100) + log(1000) = 2 + 3 = 5.",
    expectedCategory: "Overgeneralization",
    expectedRootKeywords: ["exponent", "product", "inverse", "multiplic", "log"],
    expectedLabPolicy: "none",
    expectedLabHint: "No lab needed",
    baselinePass: true,
    baselineNote: "Traces log identities to exponent laws; cleanly avoids forcing an unrelated sim.",
  },
  {
    id: "cs-01",
    domain: "CS",
    title: "Narrow Equality Recursion Base Case",
    problem:
      "Write recursive sumTo(n) for n >= 0. Why does `if (n === 1) return 1; return n + sumTo(n - 1);` crash?",
    studentWork:
      "It has a base case at 1 and decrements n each step, so it should always stop and never overflow.",
    expectedCategory: "Boundary Blindspot",
    expectedRootKeywords: ["base", "boundary", "domain", "zero", "inequality", "stack"],
    expectedLabPolicy: "break-it",
    expectedLabHint: "recursion",
    baselinePass: true,
    baselineNote: "Catches domain boundary n=0 and routes directly to Recursion Call-Stack lab.",
  },
  {
    id: "cs-02",
    domain: "CS",
    title: "Reference Aliasing in Python Lists",
    problem:
      "After `a = [1, 2]; b = a; b.append(3)`, what is `a`?",
    studentWork:
      "a stays [1, 2] because b = a copied the list into a new variable, so changing b only changes b.",
    expectedCategory: "Missing Prerequisite",
    expectedRootKeywords: ["reference", "pointer", "alias", "mutab", "memory", "object"],
    expectedLabPolicy: "none",
    expectedLabHint: "No lab needed",
    baselinePass: true,
    baselineNote: "Separates variable binding from object mutation without hallucinating a PhET sim.",
  },
  {
    id: "cs-03",
    domain: "CS",
    title: "Binary Search Unsorted Precondition",
    problem:
      "Can we run binary search directly on [9, 2, 7, 1, 5] to find 7 in O(log n) time?",
    studentWork:
      "Yes, just compare 7 with the middle element 7 or cut the array in half each time—it always halves the work.",
    expectedCategory: "Boundary Blindspot",
    expectedRootKeywords: ["sorted", "order", "monotonic", "invariant", "eliminat", "precondition"],
    expectedLabPolicy: "none",
    expectedLabHint: "No lab needed",
    baselinePass: true,
    baselineNote: "Identifies monotonic ordering invariant needed to safely discard half the array.",
  },
  {
    id: "chem-01",
    domain: "Chem & Bio",
    title: "Linear vs. Logarithmic pH Scale",
    problem:
      "How much more acidic is a solution at pH 3 compared to a solution at pH 5?",
    studentWork:
      "5 minus 3 is 2, so pH 3 is about twice as acidic as pH 5.",
    expectedCategory: "Missing Prerequisite",
    expectedRootKeywords: ["log", "tenfold", "10", "concentration", "hydronium", "power", "scale"],
    expectedLabPolicy: "phet",
    expectedLabHint: "ph-scale",
    baselinePass: true,
    baselineNote: "Traces pH to base-10 log concentration and auto-matches PhET pH Scale.",
  },
  {
    id: "chem-02",
    domain: "Chem & Bio",
    title: "Mass 'Destroyed' When Wood Burns",
    problem:
      "A 5 kg log burns down to 0.3 kg of ash. Where did the missing 4.7 kg of mass go?",
    studentWork:
      "The fire destroyed most of the matter and converted the mass directly into pure heat and light.",
    expectedCategory: "Causal Confusion",
    expectedRootKeywords: ["conservation", "gas", "open", "system", "oxygen", "co2", "matter", "atom"],
    expectedLabPolicy: "phet",
    expectedLabHint: "balancing-chemical-equations",
    baselinePass: true,
    baselineNote: "Surfaces open-system gas escape & atomic conservation; links PhET Balancing Equations.",
  },
  {
    id: "chem-03",
    domain: "Chem & Bio",
    title: "Lamarckian 'Need-Driven' Evolution",
    problem:
      "How did bacteria evolve resistance after repeated antibiotic exposure?",
    studentWork:
      "The bacteria sensed the antibiotic and intentionally mutated their DNA so they could survive it.",
    expectedCategory: "Causal Confusion",
    expectedRootKeywords: ["random", "variation", "selection", "pre-exist", "mutation", "herit"],
    expectedLabPolicy: "none",
    expectedLabHint: "No lab needed",
    baselinePass: true,
    baselineNote: "Distinguishes random pre-existing variation from directional selection pressure.",
  },
  {
    id: "prob-01",
    domain: "Probability & Finance",
    title: "Medical Test Base-Rate Neglect",
    problem:
      "A disease affects 1% of people. A test is 90% accurate for both sick and healthy people. You test positive—what is P(Sick | +)?",
    studentWork:
      "The test is 90% accurate, so there is a 90% chance I have the disease.",
    expectedCategory: "Causal Confusion",
    expectedRootKeywords: ["base", "prior", "false", "conditional", "direction", "bayes"],
    expectedLabPolicy: "break-it",
    expectedLabHint: "bayes",
    baselinePass: true,
    baselineNote: "Flags inverted conditional P(+|S) vs P(S|+) and routes to Bayes 1,000-Person Grid.",
  },
  {
    id: "prob-02",
    domain: "Probability & Finance",
    title: "Gambler's Fallacy on Fair Coin Flips",
    problem:
      "A fair coin lands Heads 6 times in a row. What is the probability the 7th flip is Tails?",
    studentWork:
      "It has to average out to 50/50 soon, so Tails is definitely overdue and way more likely than 50% now.",
    expectedCategory: "Overgeneralization",
    expectedRootKeywords: ["independen", "memory", "large numbers", "dilution", "trial"],
    expectedLabPolicy: "phet",
    expectedLabHint: "plinko-probability",
    baselinePass: true,
    baselineNote: "Separates independent trials from long-run dilution; maps to Plinko Probability.",
  },
  {
    id: "prob-03",
    domain: "Probability & Finance",
    title: "Forex Risk-to-Reward & Pip Distance",
    problem:
      "You buy EUR/USD at 1.1000 with a 20-pip stop-loss and want a 1:3 risk-to-reward target. Where is take-profit?",
    studentWork:
      "1:3 means 3 units away, so I just added 3 pips to entry and placed take-profit at 1.1003.",
    expectedCategory: "Procedural Slip",
    expectedRootKeywords: ["pip", "ratio", "distance", "multiple", "risk", "reward", "stop"],
    expectedLabPolicy: "none",
    expectedLabHint: "No lab needed",
    baselinePass: false,
    baselineNote: "Known edge case: sometimes labels as Missing Prerequisite instead of Procedural Slip; lab routing still correctly stays 'none'.",
  },
];

export const FAILURE_MODES = [
  {
    title: "Multi-Error Compound Submissions",
    symptom: "Student pastes a 10-line solution containing 3 unrelated mistakes at once.",
    mitigation:
      "System prompt enforces exactly ONE 'root' node per graph plus a cognitiveLoadNote instructing the learner to isolate the deepest prerequisite first.",
  },
  {
    title: "Category Boundary Ambiguity (Case #15)",
    symptom: "Subtle ratio slips (like Forex 1:3) sit on the border between Procedural Slip and Missing Prerequisite.",
    mitigation:
      "Graph quality is graded on root-concept isolation and Milo's transfer test rather than brittle taxonomy labels alone.",
  },
  {
    title: "Prompt Injection / Off-Topic Teach-Back",
    symptom: "Student tells Milo 'Write Python Hello World' during a Physics apex session.",
    mitigation:
      "Milo's strict transfer-problem prompt forces Milo to execute the student's rule literally—visibly failing the check without breaking persona or leaking answers.",
  },
  {
    title: "Single-API Rate Limits Under Load",
    symptom: "Free-tier LLM 429 errors during hackathon judging bursts.",
    mitigation:
      "Multi-engine router splits Graph DAGs (Gemini Flash cascade) and Milo chat (Groq LPU cascade) with bidirectional failover, while 20 PhET labs and YouTube refreshers use zero LLM tokens.",
  },
];
