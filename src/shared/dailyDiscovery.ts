import type { AgeBand } from './types.ts';
import { getAgeBand } from './types.ts';

export interface DailyDiscovery {
  id: string;
  title: string;
  pillar: string;
  skill: string;
  durationMinutes: number;
  materials: string[];
  ageAdaptations: Record<AgeBand, string>;
  parentGuide: string;
  safetyNote: string;
}

const DISCOVERIES: DailyDiscovery[] = [
  {
    id: 'market-colour-sort',
    title: 'The Little Market Basket',
    pillar: 'Early maths · Nigerian everyday life',
    skill: 'Sorting, colours and counting',
    durationMinutes: 10,
    materials: ['A few large, familiar household items or pieces of fruit'],
    ageAdaptations: {
      '2-3': 'Choose two colours. Ask your child to find one item of each colour and name it together.',
      '4-5': 'Sort the items by colour, then count how many are in each group.',
      '6': 'Sort by two features (such as colour and size). Ask which group has more and how they know.',
    },
    parentGuide: 'Pretend you are arranging a tiny market stall together. Let your child choose what to sort and celebrate their ideas.',
    safetyNote: 'Stay together. Use large, safe objects; keep small items and food hazards away from young children.',
  },
  {
    id: 'sound-detective',
    title: 'Little Sound Detectives',
    pillar: 'Language · Listening',
    skill: 'Attention, vocabulary and describing',
    durationMinutes: 8,
    materials: ['No materials needed'],
    ageAdaptations: {
      '2-3': 'Pause and listen. Can you hear a bird, fan, footsteps or a vehicle? Name the sound gently.',
      '4-5': 'Find three different sounds. Is each one loud or quiet, near or far?',
      '6': 'Describe a sound without naming it and invite your child to guess. Swap roles.',
    },
    parentGuide: 'Take turns listening quietly for a few seconds. There is no need to go outside or approach a road.',
    safetyNote: 'Stay in a familiar safe place. Do not approach traffic, electrical equipment or unfamiliar people to find sounds.',
  },
  {
    id: 'shape-hunt',
    title: 'Shapes Are Everywhere',
    pillar: 'Early maths · Visual thinking',
    skill: 'Shape recognition and observation',
    durationMinutes: 10,
    materials: ['Everyday objects already in the room'],
    ageAdaptations: {
      '2-3': 'Point to a round object and a square object. Say each shape name together.',
      '4-5': 'Find a circle, rectangle and triangle. Trace the outline in the air with a finger.',
      '6': 'Find two objects with the same shape but different sizes. Explain what makes them alike.',
    },
    parentGuide: 'Let your child lead the hunt. Use objects that are already within reach rather than climbing or moving furniture.',
    safetyNote: 'Do not climb, reach high shelves or handle breakable or sharp objects.',
  },
  {
    id: 'feelings-weather',
    title: 'What Is Your Feelings Weather?',
    pillar: 'Social-emotional learning',
    skill: 'Naming feelings and expressing needs',
    durationMinutes: 7,
    materials: ['Optional paper and crayons'],
    ageAdaptations: {
      '2-3': 'Offer simple choices: sunny, cloudy or rainy. Let your child point, gesture or use their own words.',
      '4-5': 'Ask what made the feeling appear. Listen without correcting or rushing to fix it.',
      '6': 'Explore whether two feelings can happen together, such as excitement and nervousness.',
    },
    parentGuide: 'Share your own gentle example first. Every feeling is allowed; help your child choose a safe next step if they need support.',
    safetyNote: 'Do not pressure a child to disclose private experiences. If they share something worrying, listen calmly and follow the family safeguarding plan.',
  },
  {
    id: 'story-three-pictures',
    title: 'Tell a Story in Three Pictures',
    pillar: 'Literacy · Creativity',
    skill: 'Sequencing, memory and storytelling',
    durationMinutes: 10,
    materials: ['Paper and crayons, or three objects already nearby'],
    ageAdaptations: {
      '2-3': 'Choose a beginning and an ending. Help your child name what happened.',
      '4-5': 'Make three pictures: first, next and last. Tell the story together.',
      '6': 'Invent a small problem and a kind or clever way the character solves it.',
    },
    parentGuide: 'There is no wrong story. Encourage imagination and let your child decide what happens next.',
    safetyNote: 'Use child-safe art materials and supervise their use.',
  },
  {
    id: 'counting-movement',
    title: 'Count, Clap and Move',
    pillar: 'Numeracy · Physical development',
    skill: 'Counting, rhythm and coordination',
    durationMinutes: 6,
    materials: ['A clear, uncluttered space'],
    ageAdaptations: {
      '2-3': 'Clap together slowly up to three times. Copy a simple rhythm.',
      '4-5': 'Clap, tap knees or march in patterns of up to five beats.',
      '6': 'Create a repeating rhythm and ask your child to continue the pattern.',
    },
    parentGuide: 'Keep movements gentle and adapt them to your child. Sitting and clapping is just as welcome as marching.',
    safetyNote: 'Clear the floor, avoid jumping from furniture and stop if your child feels tired or uncomfortable.',
  },
  {
    id: 'plant-watch',
    title: 'A Tiny Nature Watch',
    pillar: 'Science · Curiosity',
    skill: 'Observation and describing change',
    durationMinutes: 8,
    materials: ['A plant or tree visible from a safe place'],
    ageAdaptations: {
      '2-3': 'Look at a leaf. Notice its colour and shape.',
      '4-5': 'Compare two leaves or plants. What is the same and what is different?',
      '6': 'Make a prediction about what the plant may need to grow, then observe it again another day.',
    },
    parentGuide: 'Use a plant at home or look through a window. Wonder together rather than turning the moment into a test.',
    safetyNote: 'Do not taste unknown plants, touch unknown insects or handle soil, fertiliser or garden chemicals without adult direction.',
  },
  {
    id: 'kindness-noticing',
    title: 'Kindness Spotters',
    pillar: 'Character · Social learning',
    skill: 'Empathy and noticing helpful actions',
    durationMinutes: 7,
    materials: ['No materials needed'],
    ageAdaptations: {
      '2-3': 'Notice one helpful action someone did. Say, “That was kind.”',
      '4-5': 'Think of one safe, small way to help at home, such as putting a soft toy away.',
      '6': 'Talk about how a kind action might make another person feel. Ask before helping.',
    },
    parentGuide: 'Model kindness without demanding hugs, sharing personal belongings or ignoring a child’s boundaries.',
    safetyNote: 'Children may say no to touch or sharing. Respect personal boundaries and never make kindness mean obeying an unsafe request.',
  },
  {
    id: 'pattern-builder',
    title: 'What Comes Next?',
    pillar: 'Early maths · Reasoning',
    skill: 'Patterns and prediction',
    durationMinutes: 8,
    materials: ['A few large, safe objects in different colours'],
    ageAdaptations: {
      '2-3': 'Make a simple red-blue pattern with two large objects and repeat it.',
      '4-5': 'Create a pattern such as clap-tap-clap-tap and ask what comes next.',
      '6': 'Invite your child to invent a pattern and explain its rule.',
    },
    parentGuide: 'Use large items that cannot be swallowed. The child can also make a pattern with movements or sounds.',
    safetyNote: 'Avoid beads, coins, buttons and other small objects that could be choking hazards.',
  },
  {
    id: 'gratitude-noticing',
    title: 'Three Good Things',
    pillar: 'Wellbeing · Language',
    skill: 'Reflection and positive expression',
    durationMinutes: 5,
    materials: ['No materials needed'],
    ageAdaptations: {
      '2-3': 'Name one thing your child enjoyed today. Give them time to respond in their own way.',
      '4-5': 'Take turns naming one thing you enjoyed, one person who helped and one thing you are curious about.',
      '6': 'Describe why one moment mattered. It is okay if the day felt difficult too.',
    },
    parentGuide: 'Keep it gentle and genuine. Gratitude should never be used to dismiss sadness, fear or a real problem.',
    safetyNote: 'Do not insist that a child must feel happy or thankful when they are upset.',
  },
];

export function getDailyDiscovery(age: number, date = new Date()): DailyDiscovery {
  const dayOfYear = Math.floor(
    (Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) -
      Date.UTC(date.getFullYear(), 0, 1)) / 86_400_000,
  );
  const discovery = DISCOVERIES[((dayOfYear % DISCOVERIES.length) + DISCOVERIES.length) % DISCOVERIES.length];
  return {
    ...discovery,
    ageAdaptations: { ...discovery.ageAdaptations },
  };
}

export function getDailyDiscoveryAgeBand(age: number): AgeBand {
  return getAgeBand(age);
}

export function listDailyDiscoveries(): DailyDiscovery[] {
  return DISCOVERIES.map((item) => ({
    ...item,
    materials: [...item.materials],
    ageAdaptations: { ...item.ageAdaptations },
  }));
}
