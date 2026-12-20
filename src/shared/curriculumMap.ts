import type { AgeBand } from './types.ts';

export type LearningPillarId =
  | 'early-literacy'
  | 'early-numeracy'
  | 'science-discovery'
  | 'language-communication'
  | 'social-emotional'
  | 'creativity'
  | 'life-skills'
  | 'faith-values'
  | 'nigerian-culture'
  | 'movement-play';

export interface CurriculumSkill {
  id: string;
  title: string;
  objective: string;
  prerequisites: string[];
  observableEvidence: string[];
  ageExpectations: Record<AgeBand, string>;
  activityIds: string[];
}

export interface CurriculumPillar {
  id: LearningPillarId;
  title: string;
  description: string;
  familyOptional?: boolean;
  skills: CurriculumSkill[];
}

const PILLARS: CurriculumPillar[] = [
  {
    id: 'early-literacy',
    title: 'Early literacy',
    description: 'Build foundations for reading through stories, sounds, vocabulary, listening and print awareness.',
    skills: [
      { id: 'story-sequencing', title: 'Story sequencing', objective: 'Retell or represent a familiar event in a simple order.', prerequisites: [], observableEvidence: ['Places two events in order', 'Uses or recognises first, next or last'], ageExpectations: { '2-3': 'Join an adult in naming a character and one event.', '4-5': 'Sequence two or three familiar story events with support.', '6': 'Retell a short story with a beginning, middle and ending.' }, activityIds: ['story-three-pictures'] },
      { id: 'print-and-symbol-awareness', title: 'Print and symbol awareness', objective: 'Notice that marks, pictures and printed words carry meaning.', prerequisites: [], observableEvidence: ['Points to a picture that matches a spoken idea', 'Notices familiar signs, labels or book features'], ageExpectations: { '2-3': 'Enjoys looking at pictures and turning pages with an adult.', '4-5': 'Recognises familiar logos, labels or their own name when naturally encountered.', '6': 'Talks about how pictures, labels and written words communicate meaning.' }, activityIds: [] },
      { id: 'phonological-awareness', title: 'Sound and rhyme awareness', objective: 'Notice and play with sounds in spoken language.', prerequisites: ['listening-attention'], observableEvidence: ['Copies a sound or rhythm', 'Notices words that sound alike'], ageExpectations: { '2-3': 'Enjoys repeating familiar sounds, songs or rhythm.', '4-5': 'Joins in with rhymes and notices repeated sounds.', '6': 'Identifies simple rhymes or beginning sounds in playful activities.' }, activityIds: [] },
    ],
  },
  {
    id: 'early-numeracy',
    title: 'Early numeracy',
    description: 'Develop number sense, shape, sorting, comparison, patterns and early reasoning.',
    skills: [
      { id: 'sorting-and-classifying', title: 'Sorting and classifying', objective: 'Group familiar objects by one visible attribute.', prerequisites: [], observableEvidence: ['Groups objects by colour or type', 'Explains or shows why items belong together'], ageExpectations: { '2-3': 'Matches two objects that look alike with adult support.', '4-5': 'Sorts a small group by one feature such as colour.', '6': 'Sorts by one feature and tries a second rule such as size.' }, activityIds: ['market-colour-sort'] },
      { id: 'counting-one-to-one', title: 'Counting and one-to-one correspondence', objective: 'Connect number words with objects counted once each.', prerequisites: ['sorting-and-classifying'], observableEvidence: ['Touches or points to each object once while counting', 'Notices when an item was counted twice'], ageExpectations: { '2-3': 'Joins in counting one to three objects with an adult.', '4-5': 'Counts a small group, touching each object once.', '6': 'Counts a larger small group and checks the total.' }, activityIds: ['market-colour-sort', 'counting-movement'] },
      { id: 'shape-recognition', title: 'Shape recognition', objective: 'Recognise and describe common shapes in familiar objects.', prerequisites: [], observableEvidence: ['Matches a circle or shape to an object', 'Notices corners or straight sides'], ageExpectations: { '2-3': 'Notices round objects and objects with corners.', '4-5': 'Recognises circles, squares and rectangles in play.', '6': 'Compares shapes by sides, corners and size. ' }, activityIds: ['shape-hunt'] },
      { id: 'pattern-recognition', title: 'Patterns and sequences', objective: 'Copy, continue and create a simple repeating pattern.', prerequisites: ['counting-one-to-one'], observableEvidence: ['Copies a repeated sound or movement', 'Shows what comes next in a simple pattern'], ageExpectations: { '2-3': 'Joins a two-part repeated sound or movement.', '4-5': 'Copies a simple AB pattern with help.', '6': 'Continues and creates a simple repeating pattern.' }, activityIds: ['pattern-builder', 'counting-movement'] },
    ],
  },
  {
    id: 'science-discovery',
    title: 'Science and discovery',
    description: 'Encourage curiosity, careful observation, questions and simple cause-and-effect thinking.',
    skills: [
      { id: 'careful-observation', title: 'Observation and describing', objective: 'Notice and describe visible features of familiar natural things.', prerequisites: [], observableEvidence: ['Names or points to a visible feature', 'Compares two things using a descriptive word'], ageExpectations: { '2-3': 'Notices one colour, shape or size with an adult.', '4-5': 'Describes one or two features of a familiar object or plant.', '6': 'Compares features and shares a simple prediction.' }, activityIds: ['plant-watch'] },
      { id: 'question-and-predict', title: 'Questions and predictions', objective: 'Ask a question or make a simple prediction about something observable.', prerequisites: ['careful-observation'], observableEvidence: ['Asks a what or why question', 'Makes a simple guess that can be checked later'], ageExpectations: { '2-3': 'Shows curiosity by pointing, looking or asking for a name.', '4-5': 'Makes a simple guess about what may happen.', '6': 'Explains a prediction and revisits it after observing.' }, activityIds: [] },
      { id: 'living-things-care', title: 'Living things and care', objective: 'Recognise that plants and animals have needs and should be treated gently.', prerequisites: ['careful-observation'], observableEvidence: ['Names one basic need of a plant or animal', 'Describes a gentle, safe way to care'], ageExpectations: { '2-3': 'Names a plant or animal and practises gentle observation.', '4-5': 'Names a basic need such as water, food or safe shelter.', '6': 'Describes a supervised way to care for a plant or animal.' }, activityIds: ['plant-watch'] },
    ],
  },
  {
    id: 'language-communication',
    title: 'Language and communication',
    description: 'Grow vocabulary, listening, expressive language, conversation and confidence communicating needs.',
    skills: [
      { id: 'listening-attention', title: 'Listening attention', objective: 'Attend to and identify familiar sounds in a safe environment.', prerequisites: [], observableEvidence: ['Turns, points or names a sound', 'Distinguishes a loud/quiet or near/far sound'], ageExpectations: { '2-3': 'Notices and points to one familiar sound.', '4-5': 'Identifies a few sounds and describes one feature.', '6': 'Describes a sound and gives clues for someone else to identify it.' }, activityIds: ['sound-detective'] },
      { id: 'expressive-vocabulary', title: 'Expressive vocabulary', objective: 'Use words, gestures or pictures to describe experiences and observations.', prerequisites: ['listening-attention'], observableEvidence: ['Names a familiar object, action or feeling', 'Adds a describing word or gesture'], ageExpectations: { '2-3': 'Uses a word, sound or gesture to identify something.', '4-5': 'Uses short phrases to describe an object or event.', '6': 'Uses descriptive words to explain an idea or observation.' }, activityIds: ['sound-detective', 'plant-watch'] },
      { id: 'conversation-turn-taking', title: 'Conversation and turn-taking', objective: 'Practise taking turns to listen, speak, gesture or respond.', prerequisites: ['listening-attention'], observableEvidence: ['Waits briefly for a conversational turn with support', 'Responds in a way that relates to the shared topic'], ageExpectations: { '2-3': 'Shares a short back-and-forth interaction with an adult.', '4-5': 'Takes a few turns in a familiar conversation or game.', '6': 'Builds on another person’s idea and asks a related question.' }, activityIds: [] },
    ],
  },
  {
    id: 'social-emotional',
    title: 'Social and emotional learning',
    description: 'Support emotional vocabulary, self-regulation, empathy, boundaries and help-seeking.',
    skills: [
      { id: 'emotion-identification', title: 'Recognising feelings', objective: 'Recognise and communicate a few common feelings without pressure to explain them.', prerequisites: [], observableEvidence: ['Points to or names a feeling', 'Communicates a need or chooses not to answer'], ageExpectations: { '2-3': 'Chooses between two feeling words or pictures with support.', '4-5': 'Names a familiar feeling and may identify a support they want.', '6': 'Recognises that more than one feeling can happen at once.' }, activityIds: ['feelings-weather'] },
      { id: 'safe-help-seeking', title: 'Safe help-seeking', objective: 'Identify a trusted adult and practise asking for help in everyday situations.', prerequisites: [], observableEvidence: ['Names or points to a trusted adult', 'Practises a simple help-seeking phrase'], ageExpectations: { '2-3': 'Practises calling a familiar caregiver for help.', '4-5': 'Identifies a trusted adult in familiar settings.', '6': 'Describes a simple family-agreed plan for getting adult help. ' }, activityIds: [] },
      { id: 'empathy-and-kindness', title: 'Empathy and kindness', objective: 'Notice how actions may affect others while respecting their choices and boundaries.', prerequisites: ['emotion-identification'], observableEvidence: ['Suggests how someone might feel', 'Asks whether help is wanted'], ageExpectations: { '2-3': 'Notices a simple feeling in a familiar person or toy.', '4-5': 'Suggests a helpful action and accepts another person’s response.', '6': 'Considers different perspectives and asks what support is wanted.' }, activityIds: ['kindness-noticing'] },
      { id: 'gratitude-and-reflection', title: 'Gratitude and reflection', objective: 'Notice and communicate appreciation while making room for every feeling.', prerequisites: ['emotion-identification'], observableEvidence: ['Names or points to something appreciated', 'Expresses appreciation through words, drawing or gesture'], ageExpectations: { '2-3': 'Notices one enjoyable moment or familiar thing with an adult.', '4-5': 'Names one thing they appreciated and may say why.', '6': 'Reflects on a meaningful moment while recognising that hard feelings can also be present.' }, activityIds: ['gratitude-noticing'] },
    ],
  },
  {
    id: 'creativity',
    title: 'Creativity and imagination',
    description: 'Make space for imaginative play, drawing, music, storytelling and open-ended making.',
    skills: [
      { id: 'imaginative-story-making', title: 'Imaginative storytelling', objective: 'Invent or adapt a simple story using characters and events.', prerequisites: ['story-sequencing'], observableEvidence: ['Chooses a character or setting', 'Adds an event or ending of their own'], ageExpectations: { '2-3': 'Chooses a toy or character and joins an adult in pretend play.', '4-5': 'Adds an event to a familiar pretend story.', '6': 'Creates a short story with a character, event and ending.' }, activityIds: ['story-three-pictures'] },
      { id: 'music-and-rhythm', title: 'Music and rhythm', objective: 'Explore sound, rhythm and movement through playful repetition.', prerequisites: [], observableEvidence: ['Copies a simple rhythm', 'Creates a sound or movement pattern'], ageExpectations: { '2-3': 'Enjoys repeating one or two sounds or movements.', '4-5': 'Copies a short rhythm with support.', '6': 'Creates a rhythm for another person to copy.' }, activityIds: ['counting-movement', 'pattern-builder'] },
      { id: 'visual-expression', title: 'Visual expression', objective: 'Communicate an idea through drawing, arranging or choosing images.', prerequisites: [], observableEvidence: ['Chooses or makes an image to represent an idea', 'Describes one part of their creation'], ageExpectations: { '2-3': 'Makes marks or chooses a picture and shares attention with an adult.', '4-5': 'Uses a drawing or arrangement to represent an idea.', '6': 'Explains a simple idea represented in a drawing or design.' }, activityIds: ['story-three-pictures'] },
    ],
  },
  {
    id: 'life-skills',
    title: 'Everyday life skills',
    description: 'Practise age-appropriate independence, routines, safety awareness and practical problem-solving.',
    skills: [
      { id: 'simple-routines', title: 'Simple routines', objective: 'Participate in a familiar routine with developmentally appropriate support.', prerequisites: [], observableEvidence: ['Completes one familiar step with support', 'Recognises a predictable routine cue'], ageExpectations: { '2-3': 'Joins an adult for one small routine step.', '4-5': 'Completes a familiar two-step routine with reminders.', '6': 'Uses a simple visual or spoken sequence for a familiar routine.' }, activityIds: [] },
      { id: 'personal-safety-language', title: 'Personal safety language', objective: 'Practise saying no, stop or asking a trusted adult for help.', prerequisites: ['safe-help-seeking'], observableEvidence: ['Uses or recognises stop/no language', 'Identifies an adult to tell when uncomfortable'], ageExpectations: { '2-3': 'Learns that stop means pause and tell a familiar adult.', '4-5': 'Practises saying no or stop in a simple role-play.', '6': 'Explains that body boundaries matter and unsafe secrets should be shared with a trusted adult.' }, activityIds: [] },
      { id: 'practical-problem-solving', title: 'Practical problem-solving', objective: 'Try a safe, manageable step to solve an everyday problem with adult support.', prerequisites: ['simple-routines'], observableEvidence: ['Identifies a simple problem', 'Tries one safe next step or asks for help'], ageExpectations: { '2-3': 'Chooses between two simple solutions offered by an adult.', '4-5': 'Suggests one safe way to solve a familiar problem.', '6': 'Compares two possible solutions and asks for help when needed.' }, activityIds: [] },
    ],
  },
  {
    id: 'faith-values',
    title: 'Faith and values',
    description: 'Family-selected Bible stories, reflection, prayer and character learning. This pathway is optional and parent-controlled.',
    familyOptional: true,
    skills: [
      { id: 'faith-story-understanding', title: 'Faith story understanding', objective: 'Listen to a family-selected faith story and discuss its meaning in simple language.', prerequisites: [], observableEvidence: ['Names a character or event', 'Shares a thought or question about the story'], ageExpectations: { '2-3': 'Enjoys a short story and names a familiar character.', '4-5': 'Describes a simple event or value in a selected story.', '6': 'Connects a story theme to a safe everyday example.' }, activityIds: [] },
      { id: 'values-in-action', title: 'Values in everyday life', objective: 'Explore a family-selected value through a practical, respectful activity.', prerequisites: [], observableEvidence: ['Names or demonstrates a helpful action', 'Recognises that values do not override safety or consent'], ageExpectations: { '2-3': 'Joins an adult in one simple caring action.', '4-5': 'Describes one way to practise a selected value.', '6': 'Reflects on a value while respecting different needs and boundaries.' }, activityIds: [] },
    ],
  },
  {
    id: 'nigerian-culture',
    title: 'Nigerian culture and everyday life',
    description: 'Connect learning to familiar Nigerian homes, markets, food, nature, community and diverse experiences.',
    skills: [
      { id: 'familiar-community-contexts', title: 'Familiar community contexts', objective: 'Use familiar everyday settings as a context for language, number and social learning.', prerequisites: [], observableEvidence: ['Names a familiar place or role', 'Uses counting or describing in a familiar scenario'], ageExpectations: { '2-3': 'Recognises familiar household or community objects.', '4-5': 'Describes a familiar community setting or routine.', '6': 'Uses a familiar scenario to solve a simple counting or sorting task.' }, activityIds: ['market-colour-sort'] },
      { id: 'cultural-curiosity-and-respect', title: 'Cultural curiosity and respect', objective: 'Notice that families and communities may have different languages, foods and traditions.', prerequisites: [], observableEvidence: ['Shows curiosity without mocking differences', 'Names one way people or traditions may differ'], ageExpectations: { '2-3': 'Enjoys familiar songs, words, foods or stories with family.', '4-5': 'Notices that classmates or neighbours may do some things differently.', '6': 'Asks respectful questions about different family and community practices.' }, activityIds: [] },
    ],
  },
  {
    id: 'movement-play',
    title: 'Movement and physical play',
    description: 'Support coordination, rhythm, balance and healthy breaks through safe, optional movement.',
    skills: [
      { id: 'coordination-and-rhythm', title: 'Coordination and rhythm', objective: 'Coordinate simple, comfortable movements with a sound or count.', prerequisites: [], observableEvidence: ['Copies a gentle movement', 'Coordinates a movement with a count or rhythm'], ageExpectations: { '2-3': 'Copies one comfortable movement while seated or standing.', '4-5': 'Joins a short sequence of simple movements.', '6': 'Creates and repeats a short movement pattern.' }, activityIds: ['counting-movement'] },
      { id: 'movement-choice-and-awareness', title: 'Movement choice and body awareness', objective: 'Notice comfort and choose whether to move, pause or rest.', prerequisites: [], observableEvidence: ['Chooses a comfortable movement or rest', 'Communicates when they want to stop'], ageExpectations: { '2-3': 'Moves or watches and can pause with adult support.', '4-5': 'Chooses between two gentle movements or resting.', '6': 'Describes which movement feels comfortable and when to pause.' }, activityIds: ['counting-movement'] },
    ],
  },
];

export function listCurriculumPillars(): CurriculumPillar[] {
  return PILLARS.map((pillar) => ({
    ...pillar,
    skills: pillar.skills.map((skill) => ({
      ...skill,
      prerequisites: [...skill.prerequisites],
      observableEvidence: [...skill.observableEvidence],
      activityIds: [...skill.activityIds],
      ageExpectations: { ...skill.ageExpectations },
    })),
  }));
}

export function getCurriculumPillar(id: LearningPillarId): CurriculumPillar | undefined {
  const pillar = PILLARS.find((item) => item.id === id);
  if (!pillar) return undefined;
  return listCurriculumPillars().find((item) => item.id === id);
}

export function listCurriculumSkills(): CurriculumSkill[] {
  return listCurriculumPillars().flatMap((pillar) => pillar.skills);
}
