export interface SocialLink {
  id: string;
  label: string;
  handle: string;
  url: string;
  tabBg: string;
  border: string;
  note: string;
  isEmail?: boolean;
}

export const BUILDER_PROFILE = {
  name: "Sanskar Tiwari",
  alias: "Grimm",
  role: "15yo Builder · Hackathons, AI Agents & Trading",
  tagline: "From Python hello world to shipping multi-engine hackathon builds.",
  bio: "Hi, I am Sanskar—also well known as Grimm on the internet. I am 15 and I love trying out different things; over the last year I've jumped into everything cool, from financial trading to programming AI agents. Now here I am, going from writing hello world in Python to building for hackathons. Hope you like it :3",
  quickNote:
    "Quick note: Built and iterated fast across mobile, tablet, and Codespace—DMs and feedback are always welcome.",
  repoUrl: "https://github.com/AtomiqTraders/traceback-ed",
};

// Leave url as "" to keep a platform hidden.
export const BUILDER_SOCIALS: SocialLink[] = [
  {
    id: "x",
    label: "X / Twitter",
    handle: "@sanskarbuilds",
    url: "https://x.com/sanskarbuilds",
    tabBg: "bg-[#2B3CF0] text-white",
    border: "border-[#2B3CF0] dark:border-[#5C6CFF]",
    note: "Build logs, agents & shipping notes",
  },
  {
    id: "instagram",
    label: "Instagram",
    handle: "@sanskar.gambles",
    url: "https://instagram.com/sanskar.gambles",
    tabBg: "bg-[#B98EFF] text-[#181A2A]",
    border: "border-[#B98EFF]",
    note: "Daily experiments, trading & life",
  },
  {
    id: "email",
    label: "Email",
    handle: "grimm.xau@gmail.com",
    url: "mailto:grimm.xau@gmail.com",
    tabBg: "bg-[#FF7A1A] text-[#181A2A]",
    border: "border-[#FF7A1A]",
    note: "Direct messages, collabs & judge notes",
    isEmail: true,
  },
  {
    id: "github",
    label: "GitHub",
    handle: "@AtomiqTraders",
    url: "https://github.com/AtomiqTraders",
    tabBg: "bg-[#181A2A] text-[#F5F4F0] dark:bg-[#F5F4F0] dark:text-[#181A2A]",
    border: "border-[#181A2A] dark:border-[#F5F4F0]",
    note: "Repos, prototypes & experiments",
  },
  {
    id: "repo",
    label: "FeynMap Repo",
    handle: "AtomiqTraders/traceback-ed",
    url: "https://github.com/AtomiqTraders/traceback-ed",
    tabBg: "bg-[#2ECC71] text-[#181A2A]",
    border: "border-[#2ECC71]",
    note: "Full Next.js + multi-engine codebase",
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
    id: "youtube",
    label: "YouTube",
    handle: "Channel",
    url: "",
    tabBg: "bg-[#FFC119] text-[#181A2A]",
    border: "border-[#FFC119]",
    note: "Demos & walkthroughs",
  },
];
