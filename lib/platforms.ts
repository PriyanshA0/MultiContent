import { AtSign, Clapperboard, Globe, Link2, MessageCircle, Sparkles } from "lucide-react";

export const platformNames = [
  "instagram",
  "twitter",
  "linkedin",
  "facebook",
  "pinterest",
  "threads",
] as const;

export type Platform = (typeof platformNames)[number];

export const platformMeta: Record<
  Platform,
  {
    label: string;
    color: string;
    icon: typeof Globe;
    oauthEnabled: boolean;
  }
> = {
  instagram: {
    label: "Instagram",
    color: "#E4405F",
    icon: AtSign,
    oauthEnabled: true,
  },
  twitter: {
    label: "X",
    color: "#1DA1F2",
    icon: MessageCircle,
    oauthEnabled: true,
  },
  linkedin: {
    label: "LinkedIn",
    color: "#0A66C2",
    icon: Link2,
    oauthEnabled: true,
  },
  facebook: {
    label: "Facebook",
    color: "#1877F2",
    icon: Globe,
    oauthEnabled: true,
  },
  pinterest: {
    label: "Pinterest",
    color: "#E60023",
    icon: Sparkles,
    oauthEnabled: false,
  },
  threads: {
    label: "Threads",
    color: "#FFFFFF",
    icon: Clapperboard,
    oauthEnabled: false,
  },
};

export const publishablePlatforms: Platform[] = [
  "instagram",
  "twitter",
  "linkedin",
  "facebook",
];
