export interface SocialLink {
  id: string;
  label: string;
  handle: string;
  url: string;
  tabBg: string;
  border: string;
  note: string;
}

export const BUILDER_PROFILE = {
  name: "AtomiqTraders",
  role: "Builder · Student & Indie Developer",
  tagline: "Building calm, visual tools that make hard ideas actually click.",
  bio: "I built FeynMap for ConstructEd 2026 because getting stuck on a problem rarely means you're bad at the subject—it usually means one hidden prerequisite is fuzzy. Instead of grading answers, FeynMap maps the gap, pairs it with real PhET simulations and YouTube refreshers, and lets you lock it in by teaching Milo.",
  repoUrl: "https://github.com/AtomiqTraders/traceback-ed",
};

// Fill in any URL below and its folder card appears automatically on /builder.
// Leave url as "" to keep a platform hidden.
export const BUILDER_SOCIALS: SocialLink[] = [
  {
    id: "github",
    label: "GitHub",
    handle: "@AtomiqTraders",
    url: "https://github.com/AtomiqTraders",
    tabBg: "bg-[#181A2A] text-[#F5F4F0] dark:bg-[#F5F4F0] dark:text-[#181A2A]",
    border: "border-[#181A2A] dark:border-[#F5F4F0]",
    note: "Source code, commits & experiments",
  },
  {
    id: "repo",
    label: "FeynMap Repo",
    handle: "AtomiqTraders/traceback-ed",
    url: "https://github.com/AtomiqTraders/traceback-ed",
    tabBg: "bg-[#2ECC71] text-[#181A2A]",
    border: "border-[#2ECC71]",
    note: "Inspect the full Next.js + multi-engine codebase",
  },
  {
    id: "x",
    label: "X / Twitter",
    handle: "@yourhandle",
    url: "",
    tabBg: "bg-[#2B3CF0] text-white",
    border: "border-[#2B3CF0] dark:border-[#5C6CFF]",
    note: "Build logs & shipping updates",
  },
  {
    id: "linkedin",
    label: "LinkedIn",
    handle: "Connect on LinkedIn",
    url: "",
    tabBg: "bg-[#FF7A1A] text-[#181A2A]",
    border: "border-[#FF7A1A]",
    note: "Projects & collaborations",
  },
  {
    id: "instagram",
    label: "Instagram",
    handle: "@yourhandle",
    url: "",
    tabBg: "bg-[#B98EFF] text-[#181A2A]",
    border: "border-[#B98EFF]",
    note: "Behind-the-scenes & visuals",
  },
  {
    id: "youtube",
    label: "YouTube",
    handle: "Channel",
    url: "",
    tabBg: "bg-[#FFC119] text-[#181A2A]",
    border: "border-[#FFC119]",
    note: "Demos & walkthroughs",
  },
  {
    id: "email",
    label: "Email",
    handle: "Say hello",
    url: "",
    tabBg: "bg-[#FF7A1A] text-[#181A2A]",
    border: "border-[#FF7A1A]",
    note: "Reach out directly",
  },
];
