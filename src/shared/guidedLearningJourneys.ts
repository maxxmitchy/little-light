import type { AgeBand } from './types.ts';

export interface LearningJourneySegment {
  id: string;
  title: string;
  activityId: string;
  durationMinutes: number;
  parentCue: string;
  childPrompt: string;
  naturalStop: string;
}

export interface GuidedLearningJourney {
  id: string;
  title: string;
  subtitle: string;
  pillars: string[];
  durationMinutes: number;
  ageAdaptations: Record<AgeBand, string>;
  segments: LearningJourneySegment[];
  parentNote: string;
}

const JOURNEYS: GuidedLearningJourney[] = [
  {
    id: 'listen-and-tell',
    title: 'Listen, Imagine and Tell',
    subtitle: 'Discover sounds, then turn them into a little story.',
    pillars: ['Language and communication', 'Early literacy', 'Creativity'],
    durationMinutes: 12,
    ageAdaptations: {
      '2-3': 'Choose one familiar sound, then make a two-part story with a toy. The adult can narrate while the child points or joins in.',
      '4-5': 'Find two sounds and make a three-picture story together using first, next and last.',
      '6': 'Describe three sounds, then create a story with a beginning, a small event and an ending.',
    },
    segments: [
      { id: 'listen', title: 'Sound detective', activityId: 'sound-detective', durationMinutes: 5, parentCue: 'Sit together in a familiar safe place. Find a few sounds without travelling to look for them.', childPrompt: 'What can you hear nearby? Is it loud or soft?', naturalStop: 'Pause after identifying one or two sounds if attention is fading.' },
      { id: 'story', title: 'Make a little story', activityId: 'story-three-pictures', durationMinutes: 7, parentCue: 'Choose a character and let the child decide what happens. The story does not need to be perfect.', childPrompt: 'Who is our story about? What happens first, next and last?', naturalStop: 'Finish after two story parts for younger children, or after the ending for older children.' },
    ],
    parentNote: 'The child can answer with words, gestures, pictures or sounds. No AI call is required.',
  },
  {
    id: 'little-market-maths',
    title: 'Our Little Market',
    subtitle: 'Sort, count, find shapes and spot a repeating pattern.',
    pillars: ['Early numeracy', 'Nigerian culture and everyday life', 'Reasoning'],
    durationMinutes: 14,
    ageAdaptations: {
      '2-3': 'Use two colours and a few large objects. Stop after sorting and counting together.',
      '4-5': 'Sort by colour, find one shape and copy a simple pattern.',
      '6': 'Sort by colour or size, compare groups and invent a repeating pattern.',
    },
    segments: [
      { id: 'sort', title: 'Arrange the market stall', activityId: 'market-colour-sort', durationMinutes: 5, parentCue: 'Use only a few large, safe household objects already within reach.', childPrompt: 'Which things look the same? Let us put them together and count.', naturalStop: 'Stop once the child has sorted one or two groups.' },
      { id: 'shapes', title: 'Find shapes around us', activityId: 'shape-hunt', durationMinutes: 4, parentCue: 'Choose familiar objects on the table or floor; do not ask the child to climb or reach.', childPrompt: 'Can you find something round and something with corners?', naturalStop: 'One circle and one object with corners are enough.' },
      { id: 'pattern', title: 'Make a repeating pattern', activityId: 'pattern-builder', durationMinutes: 5, parentCue: 'Use gentle claps and knee taps, or two large toys.', childPrompt: 'Clap, tap, clap, tap. What do you think comes next?', naturalStop: 'Finish after the child copies or creates one short pattern.' },
    ],
    parentNote: 'This is pretend market play, not a real transaction. Avoid coins, small items and food that could pose a choking risk.',
  },
  {
    id: 'feelings-and-friendship',
    title: 'Feelings and Friendship',
    subtitle: 'Name a feeling, notice kindness and choose a helpful response.',
    pillars: ['Social and emotional learning', 'Language and communication', 'Life skills'],
    durationMinutes: 12,
    ageAdaptations: {
      '2-3': 'Offer two feeling choices and share one example of kindness. Do not ask for an explanation.',
      '4-5': 'Choose a feeling picture and describe a kind action from the day.',
      '6': 'Talk about more than one possible feeling and how to offer help while respecting someone’s answer.',
    },
    segments: [
      { id: 'feelings', title: 'Feelings weather', activityId: 'feelings-weather', durationMinutes: 6, parentCue: 'Model your own feeling first. The child may point, speak, draw, choose none or stop.', childPrompt: 'Which picture is closest to how you feel? Would you like me to listen, sit nearby or help?', naturalStop: 'Stop once the child has chosen, declined or communicated a need.' },
      { id: 'kindness', title: 'Notice a kind thing', activityId: 'kindness-noticing', durationMinutes: 6, parentCue: 'Use a real, ordinary example. Do not demand that the child performs a kind act.', childPrompt: 'What kind thing did someone do? How could we check whether a person wants help?', naturalStop: 'Finish after naming one kind action or simply sharing the parent example.' },
    ],
    parentNote: 'The aim is connection, not making a child feel happy or requiring them to disclose private experiences.',
  },
  {
    id: 'nature-curiosity',
    title: 'Little Nature Detectives',
    subtitle: 'Observe a leaf, describe what you see and make a tiny story.',
    pillars: ['Science and discovery', 'Language and communication', 'Creativity'],
    durationMinutes: 13,
    ageAdaptations: {
      '2-3': 'Look at one leaf or a picture, name its colour and make a short story with a toy.',
      '4-5': 'Compare two leaves, describe one sound and make a three-part story.',
      '6': 'Compare features, make a simple prediction and invent a story inspired by the observation.',
    },
    segments: [
      { id: 'observe', title: 'Look closely at a leaf', activityId: 'plant-watch', durationMinutes: 5, parentCue: 'Use a plant visible from a safe place, a window view or a picture.', childPrompt: 'What colour is the leaf? What looks the same or different?', naturalStop: 'Stop after noticing one or two features.' },
      { id: 'listen', title: 'Listen to the world', activityId: 'sound-detective', durationMinutes: 4, parentCue: 'Remain in the familiar safe place; do not go looking for sounds near roads or equipment.', childPrompt: 'Can you hear a bird, rain, a fan or another nearby sound?', naturalStop: 'One sound is enough for a short session.' },
      { id: 'imagine', title: 'Make a nature story', activityId: 'story-three-pictures', durationMinutes: 4, parentCue: 'Invite an imaginary character inspired by the leaf or sound.', childPrompt: 'What might a little leaf see on a windy day?', naturalStop: 'End after the child shares one idea or chooses to listen.' },
    ],
    parentNote: 'Do not taste unknown plants, touch unfamiliar insects or leave a supervised safe area.',
  },
  {
    id: 'rhythm-and-reflection',
    title: 'Rhythm, Numbers and Thankfulness',
    subtitle: 'Count with movement, make a pattern and notice one good moment.',
    pillars: ['Early numeracy', 'Movement and physical play', 'Wellbeing'],
    durationMinutes: 12,
    ageAdaptations: {
      '2-3': 'Count up to three gentle claps and share one enjoyable moment using a word, gesture or picture.',
      '4-5': 'Copy a short rhythm pattern and name one thing appreciated today.',
      '6': 'Create a repeating movement pattern and reflect on a moment while recognising that difficult feelings are also welcome.',
    },
    segments: [
      { id: 'count', title: 'Count with a rhythm', activityId: 'counting-movement', durationMinutes: 5, parentCue: 'Offer clapping, knee tapping, watching or resting as equal ways to participate.', childPrompt: 'Shall we clap or tap three times together?', naturalStop: 'Stop after one short count or pattern.' },
      { id: 'pattern', title: 'Create a pattern', activityId: 'pattern-builder', durationMinutes: 4, parentCue: 'Keep movements gentle and use a clear, non-slip space.', childPrompt: 'Can you make a pattern for me to copy?', naturalStop: 'One repeated pattern is enough.' },
      { id: 'gratitude', title: 'Notice a good moment', activityId: 'gratitude-noticing', durationMinutes: 3, parentCue: 'Share your own example first. The child can decline or name a difficult moment instead.', childPrompt: 'Was there something you enjoyed or appreciated today?', naturalStop: 'End after one thought, gesture or no answer.' },
    ],
    parentNote: 'Do not require movement or positivity. Rest, silence and difficult feelings are all acceptable.',
  },
];

export function listGuidedLearningJourneys(): GuidedLearningJourney[] {
  return JOURNEYS.map((journey) => ({
    ...journey,
    pillars: [...journey.pillars],
    segments: journey.segments.map((segment) => ({ ...segment })),
    ageAdaptations: { ...journey.ageAdaptations },
  }));
}

export function getGuidedLearningJourney(id: string): GuidedLearningJourney | undefined {
  return listGuidedLearningJourneys().find((journey) => journey.id === id);
}
