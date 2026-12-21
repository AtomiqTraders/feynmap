export interface VideoResource {
  title: string;
  channel: string;
  url: string;
  duration: string;
  thumbnail: string;
  note?: string;
}

const yt = (id: string, startSec?: number) =>
  startSec
    ? `https://www.youtube.com/watch?v=${id}&t=${startSec}s`
    : `https://www.youtube.com/watch?v=${id}`;

const thumb = (id: string) => `https://i.ytimg.com/vi/${id}/mqdefault.jpg`;

export const DEMO_NODE_VIDEOS: Record<string, VideoResource[]> = {
  "basic-derivatives": [
    {
      title: "Derivative formulas through geometry | Essence of calculus",
      channel: "3Blue1Brown",
      url: yt("S0_qX4VJhMQ"),
      duration: "17:34",
      thumbnail: thumb("S0_qX4VJhMQ"),
      note: "Visual intuition for power & sine rules",
    },
  ],
  "composite-structure": [
    {
      title: "Visualizing the chain rule and product rule",
      channel: "3Blue1Brown",
      url: yt("YG15m2VwSjA", 521),
      duration: "15:56",
      thumbnail: thumb("YG15m2VwSjA"),
      note: "Jumps to 8:41 · Nested function rates",
    },
  ],
  "chain-rule": [
    {
      title: "Visualizing the chain rule and product rule",
      channel: "3Blue1Brown",
      url: yt("YG15m2VwSjA", 521),
      duration: "15:56",
      thumbnail: thumb("YG15m2VwSjA"),
      note: "Jumps to 8:41 · Why rates multiply",
    },
  ],
  "trig-composite": [
    {
      title: "Visualizing the chain rule and product rule",
      channel: "3Blue1Brown",
      url: yt("YG15m2VwSjA", 521),
      duration: "15:56",
      thumbnail: thumb("YG15m2VwSjA"),
      note: "Chain rule applied to sin(x²)",
    },
  ],
  "gravity-force": [
    {
      title: "Kinematics Part 3: Projectile Motion",
      channel: "Professor Dave Explains",
      url: yt("aY8z2qO44WA"),
      duration: "7:06",
      thumbnail: thumb("aY8z2qO44WA"),
      note: "Constant downward pull of gravity",
    },
  ],
  "velocity-vs-accel": [
    {
      title: "Kinematics Part 3: Projectile Motion",
      channel: "Professor Dave Explains",
      url: yt("aY8z2qO44WA"),
      duration: "7:06",
      thumbnail: thumb("aY8z2qO44WA"),
      note: "Why acceleration stays -9.8 m/s² at apex",
    },
    {
      title: "Introduction to Projectile Motion - Formulas and Equations",
      channel: "The Organic Chemistry Tutor",
      url: yt("8NLzuURxFwY"),
      duration: "28:11",
      thumbnail: thumb("8NLzuURxFwY"),
      note: "Step-by-step worked trajectories",
    },
  ],
  "vector-independence": [
    {
      title: "Kinematics Part 3: Projectile Motion",
      channel: "Professor Dave Explains",
      url: yt("aY8z2qO44WA"),
      duration: "7:06",
      thumbnail: thumb("aY8z2qO44WA"),
      note: "Splitting vx and vy motion cleanly",
    },
  ],
  "apex-state": [
    {
      title: "Introduction to Projectile Motion - Formulas and Equations",
      channel: "The Organic Chemistry Tutor",
      url: yt("8NLzuURxFwY"),
      duration: "28:11",
      thumbnail: thumb("8NLzuURxFwY"),
      note: "Apex velocity & acceleration breakdown",
    },
  ],
  "call-stack": [
    {
      title: "Illustration of Recursive Function Calls (Call Stack)",
      channel: "ReelLearning",
      url: yt("k0bb7UYy0pY"),
      duration: "6:48",
      thumbnail: thumb("k0bb7UYy0pY"),
      note: "Visualizes stack frames in memory",
    },
  ],
  "base-case-domain": [
    {
      title: "This is a Better Way to Understand Recursion",
      channel: "Alex Hyett",
      url: yt("Q83nN97LVOU", 86),
      duration: "4:03",
      thumbnail: thumb("Q83nN97LVOU"),
      note: "Jumps to 1:26 · Exit conditions & stack",
    },
    {
      title: "Learn RECURSION in 5 minutes!",
      channel: "Bro Code",
      url: yt("ivl5-snqul8"),
      duration: "5:59",
      thumbnail: thumb("ivl5-snqul8"),
      note: "Fast code walkthrough with base cases",
    },
  ],
  "recursive-progress": [
    {
      title: "Learn RECURSION in 5 minutes!",
      channel: "Bro Code",
      url: yt("ivl5-snqul8"),
      duration: "5:59",
      thumbnail: thumb("ivl5-snqul8"),
      note: "How each call converges to stop",
    },
  ],
  "joint-counts": [
    {
      title: "Bayes theorem, the geometry of changing beliefs",
      channel: "3Blue1Brown",
      url: yt("HZGCoVF3YvM"),
      duration: "15:11",
      thumbnail: thumb("HZGCoVF3YvM"),
      note: "Natural frequencies over raw formulas",
    },
  ],
  "conditional-direction": [
    {
      title: "The medical test paradox, and redesigning Bayes' rule",
      channel: "3Blue1Brown",
      url: yt("lG4VkPoG3ko"),
      duration: "21:14",
      thumbnail: thumb("lG4VkPoG3ko"),
      note: "Exact medical test false-positive trap",
    },
    {
      title: "The Bayesian Trap",
      channel: "Veritasium",
      url: yt("R13BD8qKeTg"),
      duration: "10:37",
      thumbnail: thumb("R13BD8qKeTg"),
      note: "Intuitive real-world base-rate examples",
    },
  ],
  "bayes-update": [
    {
      title: "Bayes theorem, the geometry of changing beliefs",
      channel: "3Blue1Brown",
      url: yt("HZGCoVF3YvM"),
      duration: "15:11",
      thumbnail: thumb("HZGCoVF3YvM"),
      note: "Visual posterior probability updating",
    },
  ],
};
