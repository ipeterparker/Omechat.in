export type Guide = {
  slug: string
  title: string
  description: string
  intro: string
  sections: { h: string; p: string[] }[]
}

export const GUIDES: Guide[] = [
  {
    slug: 'stay-safe-on-random-chat-sites',
    title: 'How to Stay Safe on Random Chat Sites',
    description: 'Simple, practical safety tips for talking to strangers online: what to share, what never to share, warning signs and how to leave a chat.',
    intro: 'Random chat sites let you talk to people you have never met. Most conversations are harmless, but a few people misuse them. These simple habits keep you in control.',
    sections: [
      {
        h: 'Treat every stranger as a stranger',
        p: [
          'A friendly chat does not make someone a friend. You do not know who is really behind the screen, how old they are or what they want. Be polite, but keep a distance until you have a real reason to trust someone, and online that usually takes a long time.',
        ],
      },
      {
        h: 'What you should never share',
        p: [
          'Do not share your phone number, home address, school or workplace, passwords, bank or UPI details, or ID documents. Do not share private photos or videos. Small details add up: a school uniform, a street name or a photo with a location tag can reveal where you live.',
          'Never send money to someone you met online, even if the story sounds sad or urgent.',
        ],
      },
      {
        h: 'Warning signs to watch for',
        p: [
          'Be careful if the other person asks for money, asks you to move to another app very quickly, asks for private photos, pressures you to do something you do not want to do, or becomes angry when you say no. These are common tricks. A person who respects you will accept a no.',
        ],
      },
      {
        h: 'Use Skip and Report',
        p: [
          'You never have to stay in a chat that feels uncomfortable. Tap Skip and you are gone in one second. If someone breaks the rules with abuse, nudity or threats, use Report so the problem can be looked at. You do not owe anyone an explanation.',
        ],
      },
      {
        h: 'Tips for video chat',
        p: [
          'Check what is visible behind you: documents, school or office names, windows with a view of your street. Remember that another person can record their own screen, and no website can stop that, so only show what you would be comfortable with other people seeing.',
          'If you do not want to show your face, use text chat instead. It needs no camera or microphone.',
        ],
      },
      {
        h: 'Common tricks to know about',
        p: [
          'Some people use a friendly chat to build trust and then ask for a small favour, such as a recharge, a gift card or a quick transfer. Others send a link and say it is a photo, a game or a video, but the link is built to steal a password or install something harmful. Do not open links from strangers, and never log in to an account through a link someone sent you.',
          'Another trick is a fake emergency: the person says they are in trouble and need money right now. Real friends do not ask strangers for money. If a story pushes you to act quickly, that rush is the warning sign.',
        ],
      },
      {
        h: 'Adults only',
        p: [
          'Omechat is for people aged 18 and above. Random chat sites are not a safe place for children, and parents or guardians should make sure younger family members do not use them.',
        ],
      },
      {
        h: 'What Omechat does to help',
        p: [
          'Omechat has an 18+ rule, a Skip button, a Report button and automatic blocking of spam. No site can promise that every user behaves well, so your own care matters most. Read our guidelines and safety page for the full rules.',
        ],
      },
    ],
  },
  {
    slug: 'what-to-do-if-someone-threatens-you-online',
    title: 'What to Do If Someone Threatens or Blackmails You Online',
    description: 'Step-by-step help if a stranger threatens you, asks for money or tries to blackmail you after a chat. How to stay calm, collect proof and where to report it.',
    intro: 'If a person you met online is threatening you or asking for money, you are not alone and it is not your fault. This is a crime, and there are clear steps you can follow.',
    sections: [
      {
        h: 'Stay calm and stop replying',
        p: [
          'Scammers want you to panic and act fast. Take a breath. Stop replying, do not argue and do not try to bargain. Block the person on every app where they can reach you.',
        ],
      },
      {
        h: 'Do not pay',
        p: [
          'Paying almost never ends the problem. It usually leads to more demands. Do not send money, gift cards, photos or videos.',
        ],
      },
      {
        h: 'Keep proof',
        p: [
          'Take screenshots of messages, profile names, phone numbers, payment details and anything else the person sent. Save links and dates. Do not delete the chat. This proof helps when you report.',
        ],
      },
      {
        h: 'Report it',
        p: [
          'Report it to your local police or your country\'s cybercrime reporting service, especially if money has been taken. For example, in India use cybercrime.gov.in or call 1930, in the USA use ic3.gov, and in Australia use ReportCyber at cyber.gov.au. If the problem began on a website or app, use its Report option too.',
          'If private images are threatened to be shared, the free service StopNCII.org can help stop their spread on many major platforms.',
        ],
      },
      {
        h: 'Common tricks blackmailers use',
        p: [
          'Blackmailers often start with a friendly chat, ask you to move to another app, and then try to get a private photo or video, or a recording of the conversation. They then threaten to send it to your family or friends unless you pay. Sometimes they have nothing at all and only pretend they do, using a screenshot or a made up story to scare you.',
          'Remember that they depend on fear. A person who really has power over you does not need to rush you. If you feel pushed to pay within minutes, that pressure is part of the trick.',
        ],
      },
      {
        h: 'Tell someone you trust',
        p: [
          'Do not carry this alone. Talk to a parent, a friend, a teacher or a family member. Shame is what blackmailers rely on, and telling someone takes away their power.',
        ],
      },
      {
        h: 'If a friend is being threatened',
        p: [
          'Stay calm and listen without blaming them. Remind them that it is not their fault, help them collect proof, and encourage them to report it. Do not pay or reply on their behalf. Go with them to a trusted adult or to the police if they want that.',
        ],
      },
      {
        h: 'Protect yourself afterwards',
        p: [
          'Change your passwords, turn on two step verification, make your social accounts private and remove personal details from public profiles. Be careful with friend requests from unknown people.',
        ],
      },
    ],
  },
  {
    slug: 'how-to-start-a-conversation-with-a-stranger-online',
    title: 'How to Start a Good Conversation with a Stranger Online',
    description: 'Easy ideas for starting and ending chats with strangers online: friendly openers, questions that work, respect for boundaries and how to leave politely.',
    intro: 'Starting a chat with someone new can feel awkward. A few simple habits make conversations on random chat sites more fun for both people.',
    sections: [
      {
        h: 'Open with something simple',
        p: [
          'A short, friendly hello is enough. You can follow it with an easy question such as what the person is up to today, what music or shows they like, or what they are having for dinner. Easy, open questions get better answers than one word questions.',
        ],
      },
      {
        h: 'Ask and listen',
        p: [
          'Ask a question, then really read the answer and respond to it. People enjoy talking to someone who is curious about them. Share a little about yourself too, but nothing private.',
        ],
      },
      {
        h: 'Avoid questions that make people leave',
        p: [
          'Asking for personal details straight away, such as age, address or photos, makes many people skip you. Do not ask for private information and do not pressure anyone. Be kind: the other person is a real human being.',
        ],
      },
      {
        h: 'Easy openers that work',
        p: [
          'You do not need a clever line. Try asking what the other person is watching or listening to these days, what the weather is like where they are, or which food they could eat every day. You can also ask about hobbies such as cricket, football, games, movies or cooking. If they reply in a short way, follow up with one more small question instead of switching topics.',
        ],
      },
      {
        h: 'Keep it fun, not pushy',
        p: [
          'Jokes and light topics work better than heavy or personal ones. Avoid arguments about religion, politics or relationships with someone you just met. If the other person seems shy, give them time to answer. If they use a different language or a different style of humour, be patient and curious.',
        ],
      },
      {
        h: 'Use your own language',
        p: [
          'You can chat in English, Hindi or Hinglish. Turn on Same Country if you want to meet people from your own country, and turn it off to talk to people from all over the world.',
        ],
      },
      {
        h: 'If the chat turns negative',
        p: [
          'Sometimes a person is rude or says something that bothers you. You do not have to answer. Tap Skip, and if they broke the rules with abuse or threats, use Report. Do not try to win the argument. Your time and peace of mind matter more than the last word.',
        ],
      },
      {
        h: 'Respect a no',
        p: [
          'If someone does not want to talk, let them go. If a conversation feels uncomfortable, you can leave too. Tap Skip and move on. Not every chat will click, and that is normal.',
        ],
      },
      {
        h: 'End a chat politely',
        p: [
          'You do not have to disappear without a word. A simple "it was nice talking to you, take care" is a good way to end a chat before you tap Skip.',
        ],
      },
    ],
  },
]
