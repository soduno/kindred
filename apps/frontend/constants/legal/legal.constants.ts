import type { LegalDocument } from "@/types/legal";

export const TERMS_PATH = "/terms";
export const PRIVACY_PATH = "/privacy";

export const TERMS: LegalDocument = {
  title: "Terms of use",
  updated: "Draft · December 2026",
  intro:
    "These terms explain what you can expect from Kindred and what we expect from you. They are a working draft and will be reviewed before launch.",
  sections: [
    {
      heading: "Your account",
      paragraphs: [
        "You need to be at least 15 years old to create an account. Keep your password to yourself and tell us if you think someone else has access to your account.",
        "You are responsible for what happens on your account, so log out of devices you no longer use. You can see and end active sessions in Settings.",
      ],
    },
    {
      heading: "What you post",
      paragraphs: [
        "You own what you post. By posting, you let Kindred show it to the people you chose in its audience setting, and keep a copy for as long as it stays up.",
        "Don't post things that harass people, break the law, or that you don't have the right to share. We can remove posts and suspend accounts that do.",
      ],
    },
    {
      heading: "Marketplace",
      paragraphs: [
        "Kindred connects buyers and sellers but is not part of the sale. Meet in public, use tracked shipping, and never pay before you have seen the item.",
      ],
    },
    {
      heading: "Ending your account",
      paragraphs: [
        "You can delete your account in Settings at any time. Your posts, messages and the groups you own are removed with it.",
      ],
    },
  ],
};

export const PRIVACY: LegalDocument = {
  title: "Privacy policy",
  updated: "Draft · December 2026",
  intro:
    "This policy explains what Kindred stores about you, why, and what you can do about it. It is a working draft and will be reviewed before launch.",
  sections: [
    {
      heading: "What we store",
      paragraphs: [
        "Your profile (name, username, email, bio and city), the posts, messages and reactions you create, and the groups you join.",
        "Technical details needed to keep you logged in safely: the device and browser of each session, and when it was last active.",
      ],
    },
    {
      heading: "Who can see it",
      paragraphs: [
        "Posts are shown to the audience you pick. Direct messages are only visible to the people in the conversation. Your email is never shown to other people.",
      ],
    },
    {
      heading: "Your choices",
      paragraphs: [
        "You can make your account private, hide when you are online, and choose who can post on your wall and message you, all in Settings.",
        "You can download a copy of your data or delete your account in Settings under Security.",
      ],
    },
    {
      heading: "Cookies",
      paragraphs: [
        "We use one cookie to keep you logged in, and your browser remembers your username if you tick Remember me. We don't use advertising trackers.",
      ],
    },
  ],
};
