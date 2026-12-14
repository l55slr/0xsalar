export interface ProjectItem {
  title: string;
  url: string;
  description?: string;
  previewImage?: string;
}

export type PlatformKind = "github" | "x" | "npm" | "email";

export interface PlatformLink {
  name: string;
  url: string;
  icon: PlatformKind;
}

export const siteConfig = {
  name: "Salar",
  title: "Salar",
  description:
    "Hi, I'm Salar, a software engineer who builds almost anything that comes to mind.",
  githubUsername: "l55slr",
  xUsername: "0xsalar_",

  bio: {
    prefix: "Hi, I'm ",
    name: "Salar",
    nameUrl: "https://x.com/0xsalar_",
    suffix: " a software engineer who builds almost anything that comes to mind",
  },

  projects: [
    {
      title: "Novika",
      url: "https://novikapkg.vercel.app",
      description:
        "tests npm dependency updates.",
    },
    {
      title: "0xsalar",
      url: "https://0xsalar.vercel.app",
      description:
        "Minimalist personal website built with Next.js and TypeScript.",
    },
  ] satisfies ProjectItem[],

  platforms: [
    {
      name: "GitHub",
      url: "https://github.com/l55slr",
      icon: "github",
    },
    {
      name: "X (Twitter)",
      url: "https://x.com/0xsalar_",
      icon: "x",
    },
    {
      name: "npm",
      url: "https://www.npmjs.com/~0xsalar",
      icon: "npm",
    },
    {
      name: "Email",
      url: "mailto:salaradel12@icloud.com",
      icon: "email",
    },
  ] satisfies PlatformLink[],
};
