export interface ProjectItem {
  title: string;
  url: string;
  description?: string;
  previewImage?: string;
}

export type PlatformKind = "github" | "x" | "email";

export interface PlatformLink {
  name: string;
  url: string;
  icon: PlatformKind;
}

export const siteConfig = {
  name: "Salar",
  title: "Salar",
  description:
    "Hi. Am Salar a software engineer who build almost comes on his mind",
  githubUsername: "l55slr",
  xUsername: "0xsalar_",

  bio: {
    prefix: "Hi. Am ",
    name: "Salar",
    nameUrl: "https://x.com/0xsalar_",
    suffix: " a software engineer who build almost comes on his mind",
  },

  projects: [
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
      name: "Email",
      url: "mailto:salaradel12@icloud.com",
      icon: "email",
    },
  ] satisfies PlatformLink[],
};
