import { WorkspaceSnapshot } from '../services/repository';
import { LookingForOption } from '../types';

export const AVATAR_USER =
  'https://lh3.googleusercontent.com/aida/ALJJyrBMe6JoidoP-5vcwR2KVyJBkBkWXReopepAsdNadMVXklLlT7hshRPP88vTTA7gltpN5Z48ZjEOC_D9WTLsE80X38VEYRvQgeRpT6QpkJ9MODsm0uDQoF_NWDRfMrncyCOvTuYI3H-72KejuV6VMXQpuwUVGA9btpT3MlqHd-6ZokSQyt1GL2_qCFPsMwC06aCtqG68y0nQ7DtmYlzg1m6hF5niiwgrJveiI1Ho11hfUnpSODM';

export const AVATAR_MARCUS =
  'https://lh3.googleusercontent.com/aida/ALJJyrB6kqGj0Vzi_lM_2kAkFxsLRzEtTbdPW3eM_KUmXiW96OBL7B43qYGgYtggozf8me7s8pBau2F4T3B8iV9uKpfsIwUIAnjb-rhOdnfl2zYSCCfNCssrzb3WTbwAqDCYjddsEwSSsC0h9_wVXWBBaFiIbD3C7glybKAyr7oppQBkqzXCB8HhiS94-Yj_rq78HEkSCDiyWhMihfqkuV7vMSyBc3j41oksnwX7Jk_XeLivQWsvdkYBpA';

export const AVATAR_MAYA =
  'https://lh3.googleusercontent.com/aida/ALJJyrCU1xhmOam78VLh7O-aQ1QXQyKBrxkKveqNpe6zKC9clAPwvG0lC-dAnN29hduW0RUgXP1-mGQBxHhY-Tf-IAW-D9S8DB7ZZdqoYdASJegRnkAoJsdtUoAIPQTof1NaKNW9lc5__8cSI89Sl3ouDLdvngl6ZK07GSXtqukCFRMUz8TvcFV4bd0PFNs-iM4aIThG7kOIkwvyoK3SZgidl4bkLhevqcQMheixOelWEQyLCLD0DA';

export const AVATAR_ELENA =
  'https://lh3.googleusercontent.com/aida/ALJJyrDxDgGABKS18cYPu_PcQhGmzdbJuiICS2i7rjUT8jQYfSi8OTUK_OvPdPA_pESGeYS56eIWac_CRfXaF6zBbPwVvkeqNLiyCpH3_2RbzAXZ0c7VoYkZp0bXW5arLDa0udfrjR8fTZ0WKFCBVqSBKSTM_BhEuaoaY1zmqxDPuXKEbQCwN-nS4uV1tDn2k5PBJEdaEvgOBHoSEB9vyH7zTp9r-T54wIAQDZrrHnI_JAWaOBRRwrtv';

export const GROUP_IMG_SKETCHBOOK =
  'https://lh3.googleusercontent.com/aida/ALJJyrCXo36qEcmVF4-xlYzQ350NPUrZ_u8pk70RXL1zj56kVhVMnkljnS4xh9F1KieT9KzX6ulZaphC0ysE2YEfr5Pj3UdWeHZgLAgylQ2qX_U-ssVkQxi1TV8ok4XN3mOCTzaXmvb9UyCHpO_U-Znt3svv_wiDx-0Apuk91OglKYRJLknRRKqlD6r_jU0Pwk9tZpjwRrxHpdUUxMtxpdGFkCf44aTZWoQyJM58y3vJIqOMYsRitrlflUGX8xQ';

export const GROUP_IMG_BOOK_TEA =
  'https://lh3.googleusercontent.com/aida/ALJJyrAeHaFb0CQGgVvrZVm9eMeJXg5Y9xKH-zZSMnaO7HniuQg4Kdabg_Q05TkWKTF7TdOGTv97nCz-rDtVKsdyz8GrLj9IonkyAlbMDaMlzm6EXPbbjRyz7iHhvxMvvqQ1dvvNWJo6svIMi6h2TyuSPTL2pUe11nUfgTmMbxWrLoNUwAEXCZFvHHJ1UvNu6uHno1-rwEPSqbnbB-8W0C69kGUQN3lQoLU0U6abYVGQVD9jvHc9Cn906oM';

export const GROUP_IMG_CIVIC_TECH =
  'https://lh3.googleusercontent.com/aida/ALJJyrAw8JbV5U6KkKsu5V7zGqUcjexXAiathZbrBQy08_Ns0tgaIJIqrkKaA4xyt_sfGQORmX1kGGQyvaPWOiAgfGe9eEcVgzliMHsd0_0Yg2jWGNvFsavEyO9tXCvOgY8mA9C0_PHL6ukJ2cMei7oxOckAfGgV280JAWdV92U8uv2CuZy9bM4wZQspafFLcDMV_TwgkAEjFwADvPFphev6D5kAv0MfkhvlxuwWWrGUVl6Rm6oTlyDEATRA9w';

export const CURATED_INTEREST_CATALOG = [
  'Urban Sketching',
  'Silent Reading',
  'Civic Tech',
  'Trail Walks',
  'Analog Film',
  'Open Data',
  'Coffee Co-working',
  'Tea',
  'Indie Writing',
  'Typography',
  'Botanical Illustration',
  'Local Transit',
];

export const LOOKING_FOR_OPTIONS: LookingForOption[] = [
  'Co-builders',
  'Study group',
  'Local meetups',
  'Accountability',
  'Casual circles',
];

export const AVAILABLE_CITIES = [
  'Portland, OR',
  'Seattle, WA',
  'Online Only',
  'All Cities',
];

export const INTENT_PRESETS = [
  {
    label: 'Weekend hikes & sketching',
    text: 'Looking for weekend sketchbook walks & quiet morning coffee co-working in East Portland.',
  },
  {
    label: 'Project accountability',
    text: 'Seeking a quiet accountability buddy for weekday morning writing and indie project sprints.',
  },
  {
    label: 'Casual book & tea circles',
    text: 'Open to casual tea or neighborhood book club meetups on Thursday evenings.',
  },
];

export const SEED_WORKSPACE: WorkspaceSnapshot = {
  currentUserId: 'user-alex',
  blockedUserIds: [],
  reports: [],
  users: [
    {
      id: 'user-alex',
      name: 'Alex Rivera',
      handle: '@alexrivera',
      avatar: AVATAR_USER,
      bio: 'Tinkering with pocket watercolors, civic maps, and slow Sunday mornings. Always happy to trade book recommendations over pour-over.',
      city: 'Portland, OR',
      timezone: 'America/Los_Angeles (PST)',
      role: 'Product Designer & Printmaker',
      activeStatus: 'Active now',
      interestTags: [
        'Urban Sketching',
        'Silent Reading',
        'Civic Tech',
        'Trail Walks',
        'Analog Film',
      ],
      lookingFor: ['Local meetups', 'Co-builders', 'Accountability'],
      connectionIntent:
        'Looking for weekend sketchbook walks & quiet morning coffee co-working in East Portland.',
      icebreakerPrompt:
        'Ask me about the neighborhood bike-rack map I am sketching or my favorite Sunday bakery stop.',
      onboardingCompleted: true,
    },
    {
      id: 'user-marcus',
      name: 'Marcus Vance',
      handle: '@marcusvance',
      avatar: AVATAR_MARCUS,
      bio: 'Cartographer & civic interface designer exploring Portland greenways by bike. Previously volunteered with Chi Hack Night on transit accessibility tools.',
      city: 'Portland, OR',
      timezone: 'America/Los_Angeles (PST)',
      role: 'Civic designer · Buckman',
      activeStatus: 'Active today',
      interestTags: ['Civic Tech', 'Trail Walks', 'Coffee Co-working', 'Open Data'],
      lookingFor: ['Co-builders', 'Local meetups'],
      connectionIntent:
        'Recently moved from Chicago. Looking for a morning coffee co-working buddy or folks tinkering on neighborhood transit maps.',
      icebreakerPrompt:
        'Hey Marcus! Welcome to Portland—I’m also in East Portland and love morning coffee co-working. What transit map idea are you tinkering with?',
      onboardingCompleted: true,
    },
    {
      id: 'user-maya',
      name: 'Maya Lin',
      handle: '@mayalin',
      avatar: AVATAR_MAYA,
      bio: 'Bookbinder and neighborhood walker who keeps a tiny brass palette in every coat pocket. Hosts Sunday Sketchbook Walk and Silent Book & Tea Hour.',
      city: 'Portland, OR',
      timezone: 'America/Los_Angeles (PST)',
      role: 'Botanical illustrator & archivist',
      activeStatus: 'Active 1h ago',
      interestTags: [
        'Urban Sketching',
        'Silent Reading',
        'Tea',
        'Botanical Illustration',
      ],
      lookingFor: ['Casual circles', 'Local meetups', 'Accountability'],
      connectionIntent:
        'Ask me about my favorite pocket watercolor set or quiet neighborhood reading spots.',
      icebreakerPrompt:
        'Hey Maya! Saw we’re both into urban sketching and silent reading hours. Are you going to Sunday’s walk?',
      onboardingCompleted: true,
    },
    {
      id: 'user-elena',
      name: 'Elena Rostova',
      handle: '@elenarostova',
      avatar: AVATAR_ELENA,
      bio: 'Shooting medium-format and 35mm Tri-X around Oregon bridges, fog mornings, and quiet forest trails. Developing black-and-white rolls in a tiny home darkroom.',
      city: 'Portland, OR',
      timezone: 'America/Los_Angeles (PST)',
      role: 'Documentary photographer · St. Johns',
      activeStatus: 'Active yesterday',
      interestTags: ['Analog Film', 'Trail Walks', 'Urban Sketching'],
      lookingFor: ['Local meetups', 'Casual circles'],
      connectionIntent:
        'Always down for a Forest Park loop & 35mm photo walk.',
      icebreakerPrompt:
        'Hi Elena! I noticed we both shoot 35mm film and love weekend trail walks. Any favorite Forest Park loops?',
      onboardingCompleted: true,
    },
    {
      id: 'user-priya',
      name: 'Priya Nair',
      handle: '@priyanair',
      avatar: '',
      bio: 'Systems researcher hosting calm evening study sprints for folks reading dense urbanism and software architecture papers.',
      city: 'Seattle, WA',
      timezone: 'America/Los_Angeles (PST)',
      role: 'Distributed systems researcher',
      activeStatus: 'Active 3h ago',
      interestTags: ['Silent Reading', 'Civic Tech', 'Indie Writing', 'Open Data'],
      lookingFor: ['Study group', 'Accountability'],
      connectionIntent:
        'Looking for 2–3 steady folks for a cameras-optional Wednesday reading & paper club.',
      icebreakerPrompt:
        'Hi Priya! Your Wednesday paper reading club sounds right up my alley—what are you reading this month?',
      onboardingCompleted: true,
    },
    {
      id: 'user-sam',
      name: 'Sam Chen',
      handle: '@samchen',
      avatar: '',
      bio: 'Independent type designer and letterpress hobbyist building small web zines and community event calendars.',
      city: 'Portland, OR',
      timezone: 'America/Los_Angeles (PST)',
      role: 'Type designer & zine maker',
      activeStatus: 'Active 2d ago',
      interestTags: ['Typography', 'Indie Writing', 'Coffee Co-working', 'Analog Film'],
      lookingFor: ['Co-builders', 'Casual circles'],
      connectionIntent:
        'Trading feedback on small print zines and Thursday morning deep-work blocks.',
      icebreakerPrompt:
        'Hey Sam! Love the idea of small print zines—are you working on a new issue right now?',
      onboardingCompleted: true,
    },
  ],
  groups: [
    {
      id: 'sunday-sketchbook-walk',
      title: 'Sunday Sketchbook Walk',
      description:
        'Slow neighborhood walks in Laurelhurst & Hawthorne with pocket watercolors, followed by tea at a local bakery. All skill levels welcome.',
      category: 'Local meetups',
      locationMode: 'local',
      city: 'Portland, OR',
      tags: ['Urban Sketching', 'Trail Walks', 'Tea'],
      memberIds: ['user-maya', 'user-alex', 'user-elena', 'user-marcus'],
      createdAt: '2026-10-04T10:00:00Z',
      hostId: 'user-maya',
      scheduleLabel: '18 members · Meets Sun 10:00 AM',
      nextMeetupDate: 'Sun, Dec 20 · 10:00 AM – 12:15 PM',
      meetupLocation: 'Laurelhurst Park Stone Gate → Tabor Bread',
      imageUrl: GROUP_IMG_SKETCHBOOK,
      imageAlt: 'Open sketchbooks and coffee cups on a sunlit wooden table',
      rsvpedMemberIds: ['user-alex', 'user-maya'],
    },
    {
      id: 'silent-book-tea-hour',
      title: 'Silent Book & Tea Hour',
      description:
        'Forty minutes of cameras-optional quiet reading together every Thursday evening, followed by ten minutes to share one favorite passage.',
      category: 'Accountability',
      locationMode: 'online',
      city: 'Remote',
      tags: ['Silent Reading', 'Tea', 'Indie Writing'],
      memberIds: ['user-maya', 'user-alex', 'user-priya'],
      createdAt: '2026-10-18T19:00:00Z',
      hostId: 'user-maya',
      scheduleLabel: '24 members · Very active (Thu 7 PM)',
      nextMeetupDate: 'Thu, Dec 17 · 7:00 PM – 7:55 PM',
      meetupLocation: 'Jitsi Reading Room (link shared upon RSVP)',
      imageUrl: GROUP_IMG_BOOK_TEA,
      imageAlt: 'Ceramic teacups beside stacked hardcover books on a sunlit table',
      rsvpedMemberIds: ['user-maya'],
    },
    {
      id: 'civic-tech-studio',
      title: 'Civic Tech & Open Data Studio',
      description:
        'Bi-weekly project nights building small, useful tools for local libraries, parks, and neighborhood mutual aid. Designers, writers, and engineers welcome.',
      category: 'Co-builders',
      locationMode: 'hybrid',
      city: 'Portland, OR',
      tags: ['Civic Tech', 'Open Data', 'Local Transit'],
      memberIds: ['user-marcus', 'user-alex', 'user-priya'],
      createdAt: '2026-11-02T18:30:00Z',
      hostId: 'user-marcus',
      scheduleLabel: '31 members · Next Tue 6:30 PM',
      nextMeetupDate: 'Tue, Dec 22 · 6:30 PM – 8:30 PM',
      meetupLocation: 'Central Eastside Collective · Table 3 + Jitsi bridge',
      imageUrl: GROUP_IMG_CIVIC_TECH,
      imageAlt: 'Bright sunlit community studio table with laptops and notebooks',
      rsvpedMemberIds: ['user-marcus'],
    },
    {
      id: 'calm-systems-reading',
      title: 'Urbanism & Systems Study Circle',
      description:
        'Weekly 60-minute study group reading one long-form essay or technical paper ahead of time and unpacking ideas slowly without hype.',
      category: 'Study group',
      locationMode: 'online',
      city: 'Remote',
      tags: ['Silent Reading', 'Open Data', 'Civic Tech'],
      memberIds: ['user-priya', 'user-marcus'],
      createdAt: '2026-11-12T17:00:00Z',
      hostId: 'user-priya',
      scheduleLabel: '14 members · Meets Wed 6:00 PM PST',
      nextMeetupDate: 'Wed, Dec 16 · 6:00 PM – 7:00 PM',
      meetupLocation: 'Online Study Room (Shared Notes Doc)',
      rsvpedMemberIds: ['user-priya'],
    },
  ],
  posts: [
    {
      id: 'post-1',
      groupId: 'sunday-sketchbook-walk',
      authorId: 'user-maya',
      title: 'Laurelhurst east gate meetup & extra watercolor paper',
      body: 'For Sunday, let’s meet by the east stone gate at Laurelhurst Park at 10:00 AM sharp. I’ll bring extra travel brushes and cotton rag sheets if anyone wants to try loose ink-and-wash before we walk over to Tabor Bread.',
      createdAt: '2 hours ago',
      replies: [
        {
          id: 'rep-1',
          postId: 'post-1',
          authorId: 'user-elena',
          body: 'Bringing my Minolta X-700 along too—the winter light through the firs around 10:30 AM has been unreal.',
          createdAt: '1 hour ago',
        },
        {
          id: 'rep-2',
          postId: 'post-1',
          authorId: 'user-alex',
          body: 'Count me in! I can bring a thermos of roasted barley tea for the bench break.',
          createdAt: '40 min ago',
        },
      ],
    },
    {
      id: 'post-2',
      groupId: 'sunday-sketchbook-walk',
      authorId: 'user-marcus',
      title: 'Pocket palette recommendations for rainy days?',
      body: 'Since winter drizzle is picking up, has anyone found a compact metal tin that fits inside a raincoat pocket without leaking?',
      createdAt: 'Yesterday',
      replies: [
        {
          id: 'rep-3',
          postId: 'post-2',
          authorId: 'user-maya',
          body: 'The tiny 6-half-pan brass tin paired with a water brush is unbeatable in light mist!',
          createdAt: '20 hours ago',
        },
      ],
    },
    {
      id: 'post-3',
      groupId: 'silent-book-tea-hour',
      authorId: 'user-maya',
      title: 'Thursday optional prompt: a place remembered vividly',
      body: 'Cameras totally optional—just steep a mug of tea and settle in for 40 minutes of quiet reading. Afterward, feel free to share one short paragraph about a place you remember vividly.',
      createdAt: '1 day ago',
      replies: [
        {
          id: 'rep-4',
          postId: 'post-3',
          authorId: 'user-priya',
          body: 'Bringing a chapter from Italo Calvino’s Invisible Cities—see everyone Thursday at 7.',
          createdAt: '18 hours ago',
        },
      ],
    },
    {
      id: 'post-4',
      groupId: 'civic-tech-studio',
      authorId: 'user-marcus',
      title: 'Multnomah street-tree & bike-rack GeoJSON cleaned up',
      body: 'We wrapped up cleaning the latest neighborhood bike-rack & library drop-box coordinates! Tuesday evening we will sketch a printable pocket-map layout and test offline mobile loading.',
      createdAt: '3 hours ago',
      replies: [
        {
          id: 'rep-5',
          postId: 'post-4',
          authorId: 'user-alex',
          body: 'I mocked up two single-sheet folding layouts in SVG—will bring printed prototypes on Tuesday.',
          createdAt: '2 hours ago',
        },
      ],
    },
    {
      id: 'post-5',
      groupId: 'calm-systems-reading',
      authorId: 'user-priya',
      title: 'December reading list: Jane Jacobs & local-first software',
      body: 'This Wednesday we are pairing Chapter 2 of The Death and Life of Great American Cities with Ink & Switch’s Local-First essay. Skimming is completely fine—bring one question.',
      createdAt: '2 days ago',
      replies: [],
    },
  ],
  messages: [
    {
      id: 'dm-1',
      senderId: 'user-maya',
      recipientId: 'user-alex',
      starterMessage:
        'Hi Alex! Welcome to Sunday Sketchbook Walk—let me know if you want directions to the east stone gate at Laurelhurst.',
      createdAt: 'Yesterday, 4:15 PM',
      read: false,
    },
    {
      id: 'dm-2',
      senderId: 'user-marcus',
      recipientId: 'user-alex',
      starterMessage:
        'Saw you joined Civic Tech & Open Data Studio! Are you planning to come by Table 3 on Tuesday?',
      createdAt: 'Today, 9:10 AM',
      read: false,
    },
  ],
};
