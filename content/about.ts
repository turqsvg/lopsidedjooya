export const about = [
  'Hi! I’m Pai (paijoo), mostly active in shonen animanga communities, wiki projects, and development spaces. You can call me Paijo, Pai, Joo or Jooya. 🖤',
  'I’ve always loved drawing. Traditional art has been part of my life for as long as I can remember, and about two years ago I started exploring digital art too. Since then I’ve been learning new techniques, trying out different styles, and slowly finding an approach that feels like mine. I’m still figuring it out, and honestly that’s part of the fun.',
  'I initially got into wiki editing out of pure interest in the series I followed, which eventually grew into a passion for web development and design. Over time, I taught myself the ins and outs of wiki development, from formatting and page organization to CSS, HTML, and custom layouts.',
  'Beyond wiki editing, I also work on full-stack development, Discord bots, automation, and integrations, primarily using MediaWiki, Node.js, Python, and Discord.js. I enjoy building practical tools, refining interfaces, and creating designs that feel cohesive and suited to their respective communities.',
  'I’m particularly drawn to shonen, especially series with darker themes, though I’m always open to exploring something new. I’ve also had the opportunity to collaborate with different editors and communities, which has helped me grow both technically and creatively.',
  'My journey hasn’t always been straightforward, but between learning through personal projects, meeting like-minded people, and taking opportunities even when they don’t work out the first time, I’ve come a long way. Still learning, still building, still drawing, and always looking forward to what’s next!',
];

export const fanChapters = [
  {
    id: 'ticket', label: 'The ticket', title: 'It started with “Tell Me”',
    body: ['I came to Universe Ticket as a casual viewer. What got me curious was Vanesya’s viral moment, especially her performance of Wonder Girls’ “Tell Me,” which caught everyone’s attention. I wanted to see what the fuss was about, so I started watching.'],
  },
  {
    id: 'nan', label: 'NaN', title: 'Then I saw her do “NaN”',
    body: ['Watching Vanesya made me curious about the other contestants, so I started going through their performances too. That’s when Gehlee caught my eye, especially with “NaN.”', 'I can’t fully explain it, but something about that performance captivated me, and little by little I became a fan.'],
  },
  {
    id: 'met', label: 'Meeting her', title: 'Cebu, and then Korea',
    body: ['Since then, I’ve been lucky enough to meet her a few times, in Cebu and during some of my travels around Korea. Those moments made my appreciation for her even more special.'],
  },
  {
    id: 'why', label: 'Why her', title: 'A soft spot, always',
    body: ['I’ve always had a soft spot for Gehlee. She has such a naturally kind, angelic aura, and there’s something about her presence that makes her really easy to adore.', 'Supporting her feels warm and rewarding.'],
  },
] as const;

/** YouTube performances shown inside the NaN chapter. `id` is the part after v= in the link. */
export const nanVideos = [
  { id: '6zTNgZjGI0w', kind: 'group', badge: 'Full group', title: 'Full group performance', note: 'The whole stage, everyone together' },
  { id: 'rOsF6xEkYSU', kind: 'focus', badge: 'Gehlee focus', title: 'Gehlee focus', note: 'Camera follows just her' },
] as const;

export const fanReasons = ['Kind', 'Angelic aura', 'Easy to adore', 'Warm to support'] as const;

export const skills = [
  { area: 'Wiki development', note: 'MediaWiki development and customization', items: ['Formatting', 'Page organization', 'CSS', 'HTML', 'Custom layouts'] },
  { area: 'Bots and automation', note: 'Practical tools for communities', items: ['Discord bots', 'Discord.js', 'Node.js', 'Python', 'Automation'] },
  { area: 'Web and interfaces', note: 'Full-stack, with an eye for design', items: ['Website development', 'Frontend/UI', 'Interface design', 'Integrations', 'Tooling'] },
];
