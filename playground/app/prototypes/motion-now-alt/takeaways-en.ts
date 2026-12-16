import type { TakeawaysCopy } from "./takeaways-data";

/** Takeaways in English, translated from the Spanish copy (takeaways-es.ts). */
export const EN: TakeawaysCopy = {
  summary: "126 responses, 75 cities",
  findings: [
    { title: "Work comes through the people you know.", stat: 68, pair: "red",
      body: "68% got their latest projects through contacts or referrals. LinkedIn sits at 34% and platforms at 3%." },
    { title: "It\u2019s a craft of people working alone.", stat: 55, pair: "sky",
      body: "55% work alone and 51% are freelance." },
    { title: "Dry spells are the norm.", stat: 63, pair: "sun",
      body: "63% had an unplanned gap without work in the last year, and 49% had one of a month or more." },
    { title: "Budgets drop, but rates hold.", stat: 41, pair: "red",
      body: "41% say their clients\u2019 budgets went down. Only 14% saw their rate drop, and 42% saw it rise." },
    { title: "AI is everyday now, but nobody knows the damage.", stat: 41, pair: "sky",
      body: "41% use it every day. Asked \u201chave you lost a project to AI?\u201d, the most common answer is \u201cI don\u2019t know\u201d (48%)." },
    { title: "Human + Tool.", stat: 67, pair: "sun",
      body: "67% have already built their own tools with AI." },
    { title: "The worry is the craft, not so much oneself.", stat: 77, pair: "red",
      body: "77% think that in 3 to 5 years the craft will be challenged or shrinking, but for the next 6 months only 28% expect to do worse." },
  ],
  versus: "Versus",
  som: {
    name: "State of Motion \u201926",
    url: "https://report.mdmunich.de/",
    who: "Motion Design Munich, 170 people, Germany only",
    rows: [
      ["An older sample", "There, 74% have 8 or more years in the craft, and only 8% have 3 years or less. In Motion, Now the largest group is 3 to 7 years (43%). It\u2019s another generation."],
      ["The same way of working", "54% are freelance and 3 in 4 work on their own. It matches our 51%."],
      ["Tools", "After Effects leads in both (96% there, 90% here). The difference is 3D: there Cinema 4D reaches 51%, here 21%, while Cavalry shows up with 25%. What they most want to learn there is Blender, Rive and Houdini."],
      ["AI", "There, 85% use some AI tool (Firefly 48%, Midjourney 45%) and 61% think AI will cut budgets for standard projects a lot. Here, 41% say budgets have already gone down."],
      ["Income", "44% saw it rise and 28% saw it fall. Same pattern as ours: more people go up than down."],
      ["Future", "51% of freelancers expect motion to be valued less. Here, 77% see the craft challenged or shrinking."],
    ],
  },
  patternLabel: "The pattern across every report",
  pattern: "Work comes through contacts, rates hold even as budgets drop, AI is daily for about 4 in 10, and people worry more about the craft\u2019s future than their own.",
  ownLabel: "What only Motion, Now shows",
  own: [
    "It\u2019s global, not a single country.",
    "It asks about the tools people build with AI.",
    "It shows the doubt about AI, with that 48% saying \u201cI don\u2019t know\u201d.",
  ],
  reading: {
    label: "A reading",
    title: "Reach is not the standard.",
    intro: "Something having a lot of reach doesn\u2019t make it the standard. It\u2019s like a musician with a huge following who then can\u2019t sell that many tickets to a show.",
    items: [
      ["Viral AI demos", "Videos made \u201cin one prompt\u201d are impressive, and not long ago they couldn\u2019t be made. They\u2019re news: if the topic interests you, look into it with your own judgement."],
      ["Ethics, without a sermon", "This isn\u2019t about teaching a moral code. Someone short on money, who feels their work disappearing, will go for whatever brings income fastest. The models were trained on other people\u2019s work, but not everything is black or white."],
      ["Understanding it without liking it", "Knowing how the models were trained and where they\u2019re going is understanding the world, like understanding a political view you don\u2019t share. That doesn\u2019t mean you have to start prompting."],
      ["Where the change already happened: code", "For people who don\u2019t code, AI helps make scripts, plugins and extensions. You build systems with variables instead of a fixed result. Mechanical work that took an hour with a podcast on now takes five minutes."],
      ["Judgement as power", "Theory (composition, typography, narrative) takes time to absorb, and every mind absorbs it differently. You can generate 12,000 posters, but the result only goes as far as your judgement. \u201cWe\u2019re predictable as a crowd, but not so much as people.\u201d"],
      ["Both sides of the street", "Not using AI at all is a valid stance too, and can even be good business. Adapting is not a must."],
      ["The pace", "The biggest change is how long work takes. What used to take two days now feels slow if it takes more than one."],
    ],
  },
  limit: { label: "The limit, in one line", quote: "A snapshot, not a census.", note: "126 responses, and Europe is 67%." },
};
