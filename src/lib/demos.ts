import { DemoCase } from "./types";

export const DEMO_CASES: DemoCase[] = [
  {
    id: "calculus-chain-rule",
    subject: "Calculus",
    badge: "Math · Chain Rule",
    problem: "Find the derivative of f(x) = sin(3x² + 1) with respect to x.",
    studentWork:
      "The derivative of sin(u) is cos(u), so f'(x) = cos(3x² + 1). Since the inside is already inside cosine, we don't need to differentiate it separately.",
    precomputed: {
      subject: "Calculus",
      targetConcept: "Differentiating Composite Functions",
      misconceptionTitle: "Outer-Only Differentiation (Dropping the Inner Rate)",
      misconceptionCategory: "Missing Prerequisite",
      rootCauseNodeId: "composite-structure",
      diagnosisSummary:
        "You correctly recalled the derivative of sin(u), but treated (3x² + 1) as an inert label rather than a changing intermediate quantity whose own rate multiplies the outer rate.",
      cognitiveLoadNote:
        "Focus strictly on how nested functions chain rates together before touching trigonometric formulas again.",
      modelUsed: "precomputed-demo",
      nodes: [
        {
          id: "basic-derivatives",
          label: "Elementary Derivatives",
          summary: "Derivative rules for single-layer functions like sin(x) and x².",
          status: "mastered",
          level: 0,
          misconception: null,
          miloBelief: "I already know d/dx[sin(x)] = cos(x) and d/dx[x²] = 2x.",
          transferProblem: "What is the derivative of cos(x) + 4x?",
          expectedPrinciple: "Basic derivative rules apply directly when the input is just x.",
          sandboxType: null,
        },
        {
          id: "composite-structure",
          label: "Composite Function Layers",
          summary: "Identifying how an inner function g(x) feeds into an outer function f(g(x)).",
          status: "root",
          level: 0,
          misconception:
            "Treating the inner expression as a static placeholder instead of an active function whose output changes with x.",
          miloBelief:
            "If I see f(g(x)), the inside part just sits there safely while I differentiate the outside shell.",
          transferProblem:
            "If u = 5x changes 5 times faster than x, and y = u² changes at rate 2u per unit of u, how fast does y change per unit of x?",
          expectedPrinciple:
            "When x nudges, the inner quantity u changes first (du/dx), and that scaled change drives the outer output (dy/du · du/dx).",
          sandboxType: "chain-rule",
        },
        {
          id: "chain-rule",
          label: "Chain Rule Rate Multiplication",
          summary: "Multiplying outer sensitivity f'(g(x)) by inner speed g'(x).",
          status: "shaky",
          level: 1,
          misconception: "Forgetting the multiplicative g'(x) factor.",
          miloBelief:
            "I think d/dx[(2x + 3)⁴] is just 4(2x + 3)³ because the power rule already handled the 4.",
          transferProblem: "Differentiate h(x) = (4x - 1)³ with respect to x.",
          expectedPrinciple:
            "Differentiate the outer layer keeping the inside intact, then multiply by the derivative of the inside: 3(4x - 1)² · 4.",
          sandboxType: "chain-rule",
        },
        {
          id: "trig-composite",
          label: "Composite Trig Derivatives",
          summary: "Applying the chain rule to nested trigonometric expressions.",
          status: "shaky",
          level: 2,
          misconception: "Leaving off the inner polynomial derivative on sin(3x² + 1).",
          miloBelief: "Derivative of sin(3x² + 1) should just be cos(3x² + 1).",
          transferProblem: "Differentiate p(x) = cos(2x³) with respect to x.",
          expectedPrinciple: "Outer derivative -sin(2x³) multiplied by inner derivative 6x².",
          sandboxType: "chain-rule",
        },
      ],
      edges: [
        { id: "e1", source: "basic-derivatives", target: "chain-rule", relation: "feeds" },
        { id: "e2", source: "composite-structure", target: "chain-rule", relation: "blocks" },
        { id: "e3", source: "chain-rule", target: "trig-composite", relation: "blocks" },
      ],
    },
  },
  {
    id: "physics-projectile",
    subject: "Physics",
    badge: "Physics · Projectile",
    problem:
      "A ball is kicked upward at an angle of 45° (ignore air resistance). At the very top of its flight, what are its velocity and acceleration?",
    studentWork:
      "At the peak, the ball stops moving for a split second so its velocity is 0 and its acceleration is also 0 because it isn't speeding up or slowing down right at the top.",
    precomputed: {
      subject: "Physics",
      targetConcept: "2D Projectile Motion at Apex",
      recommendedPhetSlug: "projectile-motion",
      misconceptionTitle: "Zero-Velocity Implies Zero-Acceleration Fallacy",
      misconceptionCategory: "Causal Confusion",
      rootCauseNodeId: "velocity-vs-accel",
      diagnosisSummary:
        "You conflated instantaneous vertical velocity being zero with acceleration being zero—and forgot that horizontal velocity stays constant throughout the entire arc.",
      cognitiveLoadNote:
        "Separate 'where velocity is right now' from 'how fast velocity is changing' before combining 2D axes.",
      modelUsed: "precomputed-demo",
      nodes: [
        {
          id: "gravity-force",
          label: "Constant Gravitational Force",
          summary: "Earth pulls downward with constant force mg at every point in flight.",
          status: "mastered",
          level: 0,
          misconception: null,
          miloBelief: "Gravity pulls downward near Earth at 9.8 m/s².",
          transferProblem: "Does gravity turn off when a tossed coin reaches its highest point?",
          expectedPrinciple: "Gravity acts continuously downward throughout flight.",
          sandboxType: null,
        },
        {
          id: "velocity-vs-accel",
          label: "Velocity vs. Acceleration Independence",
          summary: "Acceleration measures the rate of change of velocity, not velocity's current value.",
          status: "root",
          level: 0,
          misconception:
            "Assuming that when velocity passes through 0 m/s, acceleration must also become 0 m/s².",
          miloBelief:
            "If an object is stopped for an instant at the top, its acceleration has to be zero too—otherwise it would be moving!",
          transferProblem:
            "A ball thrown straight up has v = +2 m/s at t = 0.8s, v = 0 at t = 1.0s, and v = -2 m/s at t = 1.2s. What is its acceleration at t = 1.0s?",
          expectedPrinciple:
            "Acceleration is Δv/Δt; velocity is actively changing from positive to negative through zero, so acceleration remains -9.8 m/s².",
          sandboxType: "projectile",
          phetSlug: "projectile-motion",
        },
        {
          id: "vector-independence",
          label: "Independent X/Y Motion Axes",
          summary: "Horizontal velocity stays constant while gravity only changes vertical velocity.",
          status: "shaky",
          level: 1,
          misconception: "Assuming total speed drops to zero at the apex of an angled launch.",
          miloBelief: "At the highest point of a 45° kick, the ball freezes completely in mid-air.",
          transferProblem:
            "A ball launches with vx = 10 m/s and vy = 10 m/s. What is its speed at the peak?",
          expectedPrinciple:
            "Vertical velocity vy = 0 at the peak, but horizontal vx = 10 m/s is untouched by gravity, so speed is 10 m/s.",
          sandboxType: "projectile",
          phetSlug: "projectile-motion",
        },
        {
          id: "apex-state",
          label: "Apex Kinematics State",
          summary: "Combining vx ≠ 0, vy = 0, and ay = -g at the trajectory peak.",
          status: "shaky",
          level: 2,
          misconception: "Claiming both velocity and acceleration equal zero at the peak.",
          miloBelief: "At the peak, v = 0 and a = 0.",
          transferProblem:
            "At the apex of a soccer kick, which direction do the velocity vector and acceleration vector point?",
          expectedPrinciple:
            "Velocity points purely horizontally; acceleration points purely straight down (-9.8 m/s²).",
          sandboxType: "projectile",
          phetSlug: "projectile-motion",
        },
      ],
      edges: [
        { id: "p1", source: "gravity-force", target: "velocity-vs-accel", relation: "drives" },
        { id: "p2", source: "velocity-vs-accel", target: "apex-state", relation: "blocks" },
        { id: "p3", source: "vector-independence", target: "apex-state", relation: "blocks" },
      ],
    },
  },
  {
    id: "cs-recursion",
    subject: "Computer Science",
    badge: "CS · Recursion",
    problem: "Write a recursive function sumTo(n) that returns 1 + 2 + ... + n for any integer n ≥ 0.",
    studentWork:
      "function sumTo(n) {\n  if (n === 1) return 1;\n  return n + sumTo(n - 1);\n}\nThis works for all non-negative integers because it keeps subtracting 1 until it hits 1.",
    precomputed: {
      subject: "Computer Science",
      targetConcept: "Total Recursive Termination",
      misconceptionTitle: "Narrow Base-Case Boundary Blindspot",
      misconceptionCategory: "Boundary Blindspot",
      rootCauseNodeId: "base-case-domain",
      diagnosisSummary:
        "Your recursive step assumes every input approaches 1 from above, missing n = 0—which skips the equality check (n === 1) and recurses into negative infinity until a stack overflow.",
      cognitiveLoadNote:
        "Trace the call stack on the lowest edge of the input domain (n = 0) before optimizing the recursive formula.",
      modelUsed: "precomputed-demo",
      nodes: [
        {
          id: "call-stack",
          label: "Call Stack Frame Lifecycle",
          summary: "Each recursive call pushes a frame onto memory until a base case returns.",
          status: "mastered",
          level: 0,
          misconception: null,
          miloBelief: "Each call waits for the inner call to return before adding n.",
          transferProblem: "What happens in memory when a recursive function never hits a return?",
          expectedPrinciple: "Unbounded frames exhaust stack memory (RangeError / Stack Overflow).",
          sandboxType: "recursion",
        },
        {
          id: "base-case-domain",
          label: "Domain-Complete Base Cases",
          summary: "Guarding every minimum valid input (and inequality bounds) so recursion cannot step past the stop condition.",
          status: "root",
          level: 0,
          misconception:
            "Using strict equality (n === 1) that misses valid smaller inputs like n = 0.",
          miloBelief:
            "As long as I have `if (n === 1) return 1`, the function has a base case so it can't loop forever!",
          transferProblem:
            "Trace `countdown(0)` if the code says `if (n === 1) return 'go'; return countdown(n - 1);`.",
          expectedPrinciple:
            "At n = 0, n === 1 is false, so it calls countdown(-1), countdown(-2)... forever. Use `if (n <= 0) return 0` to catch the entire boundary.",
          sandboxType: "recursion",
        },
        {
          id: "recursive-progress",
          label: "Monotonic Convergence",
          summary: "Every recursive branch must strictly move closer to a reachable base case.",
          status: "shaky",
          level: 1,
          misconception: "Assuming subtracting 1 always moves toward n === 1 regardless of starting value.",
          miloBelief: "Subtracting 1 always makes n smaller, so it must hit the base case eventually.",
          transferProblem:
            "Does `n - 2` always hit `if (n === 0)` when starting from n = 5?",
          expectedPrinciple:
            "No—5 → 3 → 1 → -1 skips 0 completely; base cases must cover the full range (n <= 0).",
          sandboxType: "recursion",
        },
      ],
      edges: [
        { id: "c1", source: "call-stack", target: "recursive-progress", relation: "supports" },
        { id: "c2", source: "base-case-domain", target: "recursive-progress", relation: "blocks" },
      ],
    },
  },
  {
    id: "prob-bayes",
    subject: "Probability",
    badge: "Stats · Base Rate",
    problem:
      "A rare disease affects 1% of people. A test is 90% accurate (90% true positive, 10% false positive). If you test positive, roughly what is the chance you actually have the disease?",
    studentWork:
      "Since the test is 90% accurate and I got a positive result, there is a 90% chance I have the disease.",
    precomputed: {
      subject: "Probability",
      targetConcept: "Conditional Probability & Bayes' Rule",
      misconceptionTitle: "Base-Rate Neglect & Inverse Conditional Confusion",
      misconceptionCategory: "Overgeneralization",
      rootCauseNodeId: "conditional-direction",
      diagnosisSummary:
        "You swapped P(Positive | Sick) with P(Sick | Positive), ignoring that 10% false positives across the 99% healthy population far outnumber true positives from the 1% sick group.",
      cognitiveLoadNote:
        "Skip the Bayes formula for a moment—convert percentages into a concrete group of 1,000 people first.",
      modelUsed: "precomputed-demo",
      nodes: [
        {
          id: "joint-counts",
          label: "Natural Frequency Counts",
          summary: "Turning percentages into concrete headcounts out of 1,000 people.",
          status: "mastered",
          level: 0,
          misconception: null,
          miloBelief: "1% of 1,000 people is 10 people, and 99% is 990 people.",
          transferProblem: "Out of 1,000 people with a 1% disease rate, how many are healthy?",
          expectedPrinciple: "990 people are healthy and 10 people are sick.",
          sandboxType: "bayes",
        },
        {
          id: "conditional-direction",
          label: "Conditional Direction: P(A|B) ≠ P(B|A)",
          summary: "Distinguishing test sensitivity P(Pos|Sick) from posterior probability P(Sick|Pos).",
          status: "root",
          level: 0,
          misconception:
            "Equating the probability of testing positive when sick with the probability of being sick when testing positive.",
          miloBelief:
            "If 90% of sick people test positive, then obviously 90% of positive tests belong to sick people!",
          transferProblem:
            "Out of 1,000 people (10 sick, 990 healthy), 9 sick people test positive and 99 healthy people get false positives. What fraction of positive tests are actually sick?",
          expectedPrinciple:
            "Only 9 out of (9 + 99) = 108 positive tests (~8.3%) are actually sick because the healthy pool is much larger.",
          sandboxType: "bayes",
        },
        {
          id: "bayes-update",
          label: "Posterior Base-Rate Updating",
          summary: "Weighing true positives against all positives (true + false).",
          status: "shaky",
          level: 1,
          misconception: "Ignoring the prior 1% prevalence when interpreting a positive test.",
          miloBelief: "How common the disease is shouldn't change what a 90%-accurate test means.",
          transferProblem:
            "If a disease is 10× rarer (0.1% instead of 1%), does a positive test become more or less likely to be a false alarm?",
          expectedPrinciple:
            "Much more likely to be a false alarm, because healthy false positives overwhelm the tiny sick group.",
          sandboxType: "bayes",
        },
      ],
      edges: [
        { id: "b1", source: "joint-counts", target: "bayes-update", relation: "feeds" },
        { id: "b2", source: "conditional-direction", target: "bayes-update", relation: "blocks" },
      ],
    },
  },
];
