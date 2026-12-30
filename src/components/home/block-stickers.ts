import type { StickerSpot } from "./parallax-block";

// Sticker layouts for the blocks that use ParallaxBlock. The stickers were
// taken off the 3D models (from the designer's original .glb files, 240px at
// most). The models keep their own stickers; these are copies.

// Section3's token block, around the coin: the trophy model's stickers. Most
// have their colours turned to complements of the block's green and a corner
// peeled back: those copies are in /media/stickers/on-green-folded.
export const TOKEN_STICKER_SET = "on-green-folded";
export const TOKEN_STICKERS: StickerSpot[] = [
  {
    name: "early-pass",
    width: 240,
    height: 85,
    className: "-left-2 top-[9%] w-16 -rotate-8",
  },
  {
    name: "cheq-wink",
    width: 239,
    height: 240,
    className: "left-[9%] top-[42%] w-10 rotate-12",
  },
  {
    name: "gold-star",
    width: 240,
    height: 230,
    className: "left-[25%] top-[30%] w-6 -rotate-12",
  },
  {
    name: "quick-match",
    width: 240,
    height: 90,
    className: "-left-2 -bottom-1 w-17 -rotate-6",
  },
  {
    name: "cheq-star",
    width: 240,
    height: 232,
    className: "left-[26%] bottom-[6%] w-7 rotate-12",
  },
  {
    name: "gold-stars",
    width: 240,
    height: 198,
    className: "right-[23%] top-[5%] w-8 rotate-8",
  },
  {
    name: "cheq-magenta",
    width: 240,
    height: 240,
    className: "-right-2 -top-2 w-11 rotate-12",
  },
  {
    name: "gainers",
    width: 240,
    height: 171,
    className: "right-[5%] top-[40%] w-14 rotate-6",
  },
  {
    name: "cheq-plum",
    width: 240,
    height: 240,
    className: "-right-3 -bottom-3 w-12 -rotate-10",
  },
];

// Section2's versus blocks: the coin block's stickers plus copies of the
// coin's own, split between the two. Original colours (the blocks'
// backgrounds change with each rival), most with a corner peeled back.
export const VERSUS_STICKER_SET = "folded";
export const VERSUS_TOP_STICKERS: StickerSpot[] = [
  {
    name: "lfg-onchain",
    width: 240,
    height: 240,
    className: "-left-3 -top-3 w-14 -rotate-12",
  },
  {
    name: "gold-stars",
    width: 240,
    height: 198,
    className: "left-[24%] top-[10%] w-8 rotate-8",
  },
  {
    name: "heart",
    width: 240,
    height: 210,
    className: "left-[6%] top-[50%] w-9 -rotate-8",
  },
  {
    name: "quick-match",
    width: 240,
    height: 90,
    className: "left-[16%] -bottom-1 w-17 rotate-4",
  },
  {
    name: "champ",
    width: 240,
    height: 80,
    className: "right-[14%] top-[9%] w-15 rotate-8",
  },
  {
    name: "gainers",
    width: 240,
    height: 171,
    className: "-right-1 top-[38%] w-13 -rotate-6",
  },
  {
    name: "cheq-magenta",
    width: 240,
    height: 240,
    className: "right-[24%] -bottom-3 w-10 rotate-12",
  },
];
export const VERSUS_BOTTOM_STICKERS: StickerSpot[] = [
  {
    name: "cheq-word",
    width: 240,
    height: 122,
    className: "-left-2 top-[8%] w-16 -rotate-8",
  },
  {
    name: "gold-star",
    width: 240,
    height: 230,
    className: "left-[27%] top-[38%] w-6 -rotate-12",
  },
  {
    name: "cheq-sunset",
    width: 240,
    height: 240,
    className: "left-[7%] bottom-[4%] w-11 rotate-10",
  },
  {
    name: "early-pass",
    width: 240,
    height: 85,
    className: "right-[8%] top-[7%] w-16 rotate-6",
  },
  {
    name: "cheq-wink",
    width: 239,
    height: 240,
    className: "-right-2 top-[44%] w-10 -rotate-12",
  },
  {
    name: "cheq-star",
    width: 240,
    height: 232,
    className: "right-[26%] bottom-[3%] w-8 rotate-12",
  },
  {
    name: "cheq-plum",
    width: 240,
    height: 240,
    className: "left-[30%] -bottom-4 w-10 -rotate-6",
  },
];

// The leaderboard's @ card: the team's username stickers (from the designer's
// SVGs) with a few of the others, most with a corner peeled back. They sit
// in towards the @, partly behind it (the Cheq head in its middle), and the
// username ones stay inside the card so the names read in full.
export const AT_STICKER_SET = "folded";
export const AT_STICKERS: StickerSpot[] = [
  {
    name: "at-milan",
    width: 240,
    height: 121,
    className: "left-[9%] top-[10%] w-21 -rotate-8",
  },
  {
    name: "at-kuro",
    width: 240,
    height: 101,
    className: "right-[7%] top-[13%] w-21 rotate-8",
  },
  {
    name: "heart",
    width: 240,
    height: 210,
    className: "left-[15%] top-[44%] w-9 -rotate-12",
  },
  {
    name: "gold-stars",
    width: 240,
    height: 198,
    className: "right-[13%] top-[45%] w-11 rotate-10",
  },
  {
    name: "at-bims",
    width: 240,
    height: 240,
    className: "left-[9%] bottom-[7%] w-18 rotate-12",
  },
  {
    name: "cheq-plum",
    width: 240,
    height: 240,
    className: "left-[43%] top-[38%] w-12 rotate-6",
  },
  {
    name: "at-deji",
    width: 240,
    height: 122,
    className: "right-[7%] bottom-[10%] w-21 -rotate-6",
  },
];
