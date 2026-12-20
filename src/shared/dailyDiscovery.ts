import type { AgeBand } from './types.ts';
import { getAgeBand } from './types.ts';

export interface DailyDiscovery {
  id: string;
  title: string;
  pillar: string;
  skill: string;
  durationMinutes: number;
  materials: string[];
  childIntro: string;
  parentScript: string[];
  steps: string[];
  example: string;
  ageAdaptations: Record<AgeBand, string>;
  outcome: string;
  parentGuide: string;
  safetyNote: string;
}

const DISCOVERIES: DailyDiscovery[] = [
  {
    id: 'market-colour-sort',
    title: 'Open a Little Market Stall',
    pillar: 'Early maths · Nigerian everyday life',
    skill: 'Sorting, colour recognition and counting',
    durationMinutes: 10,
    materials: ['4–6 large safe household objects in two or three colours (for example, a large cup, toy and cloth). No food is required.'],
    childIntro: 'We are opening a tiny shop! Let us put things of the same colour together and count what we have.',
    parentScript: ['“Welcome to our little shop! Can you help me arrange these things?”', '“Let us put the things that look the same colour together.”', '“How many are in this group? Let us count slowly together.”'],
    steps: ['Place four to six large, safe objects on a clear table or mat.', 'Pick up one object and name its colour. Ask your child to find another object that looks the same colour.', 'Make a small group for each colour. Let your child move the objects.', 'Touch each object once as you count it aloud. Count each group together.', 'Finish by asking which group has more, or simply name the colours you found.'],
    example: 'If you have a blue cup, blue toy and blue cloth, put them together and count: “One, two, three blue things!”',
    ageAdaptations: {
      '2-3': 'Use only two colours and two or three large objects. You do the counting while your child points, matches or names a colour.',
      '4-5': 'Use up to three colours. Let your child sort the objects and count each group with you.',
      '6': 'Ask your child to sort by colour and then by size. Ask: “Which group has more? How can we check?”',
    },
    outcome: 'Your child practises noticing similarities, naming colours, sorting objects and counting one object at a time.',
    parentGuide: 'There is no need to correct every answer. Name what your child notices and demonstrate gently if they are unsure. You can use familiar objects from home; this is pretend play, not a real buying or selling exercise.',
    safetyNote: 'Use objects too large to swallow. Avoid coins, bottle caps, beans, beads, batteries, sharp objects and breakables. Supervise throughout.',
  },
  {
    id: 'sound-detective',
    title: 'Find Three Sounds Around You',
    pillar: 'Language · Listening',
    skill: 'Listening attention, vocabulary and describing',
    durationMinutes: 8,
    materials: ['No materials needed. Stay in a familiar room or safe enclosed space.'],
    childIntro: 'Let us become sound detectives. We will be quiet for a moment and discover what we can hear.',
    parentScript: ['“Close your eyes if you want, or just sit quietly. What can you hear?”', '“I can hear a fan. Is it loud or soft?”', '“Can you make a sound like the one we heard?”'],
    steps: ['Sit together in a familiar, comfortable place.', 'Stay quiet for ten seconds and listen. Do not ask your child to close their eyes if they do not want to.', 'Name one sound you can both hear, such as a fan, birds, rain or footsteps.', 'Listen again and find one or two more sounds.', 'Take turns copying a safe sound with your voice or hands, then describe it as loud, soft, near or far.'],
    example: 'You might say: “I hear the fan going vrrrr. It is a steady sound. Can you hear it too?” Your child might point, imitate it or name something else.',
    ageAdaptations: {
      '2-3': 'Find just one sound. Name it and invite your child to point or copy it. Give them time to respond.',
      '4-5': 'Find two or three sounds. Ask whether each sound is loud or quiet, near or far.',
      '6': 'Take turns describing a sound without naming it. Let the other person guess what made it.',
    },
    outcome: 'Your child practises listening carefully, learning words for everyday sounds and describing what they notice.',
    parentGuide: 'Accept pointing, gestures and sound imitations as answers. If the room is noisy, choose one sound together rather than trying to hear everything.',
    safetyNote: 'Do not go near roads, generators, electrical equipment, construction areas or unfamiliar people to find sounds. Never play loud sounds close to a child’s ears.',
  },
  {
    id: 'shape-hunt',
    title: 'Find Circles and Squares at Home',
    pillar: 'Early maths · Visual thinking',
    skill: 'Recognising shapes and observing details',
    durationMinutes: 10,
    materials: ['Three or four familiar objects already within reach, such as a plate, book, box or picture.'],
    childIntro: 'Shapes are hiding in things we use every day. Let us find a circle and a square!',
    parentScript: ['“This plate is round, like a circle. Can you find something else that is round?”', '“This book has corners. Let us look for a square or rectangle.”', '“What is the same about these two shapes?”'],
    steps: ['Show your child a round plate or another safe round object. Trace its outline in the air.', 'Look together for one more round object that is already within reach.', 'Show a square or rectangular object, such as a book cover or box.', 'Compare the shapes: a circle is round; a square has four straight sides and four corners.', 'Ask your child to point to their favourite shape or trace it in the air.'],
    example: '“The plate is a circle because it goes all the way round. The book is a rectangle because it has four sides and four corners.”',
    ageAdaptations: {
      '2-3': 'Find just one round object and one object with corners. Let your child point and copy the shape name.',
      '4-5': 'Find a circle, square and rectangle. Count the corners together on the square and rectangle.',
      '6': 'Find two objects with the same shape but different sizes. Ask how they are alike and how they differ.',
    },
    outcome: 'Your child practises recognising basic shapes, noticing edges and corners, and using describing words.',
    parentGuide: 'Use only objects already within reach. If your child calls a rectangle a square, show the difference gently instead of turning it into a test.',
    safetyNote: 'Do not ask children to climb, reach high shelves, move heavy furniture or handle glass, knives or sharp-edged objects.',
  },
  {
    id: 'feelings-weather',
    title: 'Choose a Feelings Weather Picture',
    pillar: 'Social-emotional learning',
    skill: 'Naming feelings and communicating needs',
    durationMinutes: 7,
    materials: ['Paper and crayons, or simply use the four weather examples below. Drawing is optional.'],
    childIntro: 'Sometimes our feelings can be like the weather. We might feel sunny and happy, rainy and sad, cloudy and unsure, or stormy and angry. Every feeling is okay.',
    parentScript: ['“Here are four weather pictures. Sunny can mean happy. Rainy can mean sad. Cloudy can mean unsure. Stormy can mean angry.”', '“Which picture is closest to how you feel right now? You can point, tell me, or choose none.”', '“Would you like me to listen, sit with you, have a quiet moment, or help you with something?”'],
    steps: ['Draw or imagine four simple pictures: a sun, rain cloud, grey cloud and storm cloud.', 'Explain the choices using the simple feeling words: happy, sad, unsure and angry. Make clear that the pictures are only examples.', 'Choose a picture for your own feeling first, so your child sees how the game works.', 'Invite your child to point to a picture, say a feeling, draw their own picture or skip the choice.', 'If they choose a feeling, ask whether they want you to listen, sit nearby, have a quiet moment or help with something.', 'Thank them for sharing. Do not insist on a reason or try to change the feeling.'],
    example: '“I feel a little cloudy because I am tired. I think I need a quiet cup of tea.” A child might point to the rainy picture and say “sad”. You can reply: “Thank you for telling me. I am here with you.”',
    ageAdaptations: {
      '2-3': 'Show only two choices at a time, such as happy or sad. Let your child point, gesture or use their own words. Do not expect an explanation.',
      '4-5': 'Show all four pictures. Invite your child to choose one and, only if they want, tell you whether they need a hug, help, play or quiet time.',
      '6': 'Explain that people can have more than one feeling at once. Ask: “Can you feel excited and a little worried together?” Accept any answer or no answer.',
    },
    outcome: 'Your child practises recognising a few basic emotions and communicating a need. The aim is connection, not making a child feel happy.',
    parentGuide: 'Let your child lead. You can say “I hear you” without fixing the problem. A child may choose more than one picture, choose none or stop playing. All are acceptable.',
    safetyNote: 'Never pressure a child to explain a feeling or disclose a private experience. Do not dismiss sadness or fear. If a child shares something worrying, stay calm, listen without leading questions and follow the family safeguarding plan with an appropriate safe adult.',
  },
  {
    id: 'story-three-pictures',
    title: 'Make a Story: First, Next, Last',
    pillar: 'Literacy · Creativity',
    skill: 'Story sequencing, memory and expressive language',
    durationMinutes: 10,
    materials: ['Paper and crayons, or three familiar large toys/objects.'],
    childIntro: 'We are going to make up a little story. Every story can have a beginning, something that happens next, and an ending.',
    parentScript: ['“Who is our story about? A child, an animal or a toy?”', '“What happens first?”', '“What happens next?”', '“How does our story end?”'],
    steps: ['Choose a character together, such as a rabbit, a child or a favourite toy.', 'Make or describe the first picture: where is the character and what are they doing?', 'Make the next picture: what happens after that?', 'Make the last picture: how does the story finish?', 'Tell the three parts aloud using “first”, “next” and “last”. Let your child change the story at any time.'],
    example: 'First, a little rabbit sees a mango. Next, the rabbit asks a friend to help reach a safe low branch. Last, they share the mango with their family.',
    ageAdaptations: {
      '2-3': 'Use two pictures or two toy positions: first and last. You tell the story while your child points or names the character.',
      '4-5': 'Make three pictures together. Ask your child what happens first, next and last.',
      '6': 'Add a small, gentle problem and let your child invent two possible ways the character could solve it.',
    },
    outcome: 'Your child practises putting events in order, remembering details and expressing ideas through words, gestures or pictures.',
    parentGuide: 'Follow your child’s imagination. The story does not need to make perfect sense. Praise their ideas rather than the neatness of their drawing.',
    safetyNote: 'Use child-safe crayons and paper. If using toys, choose large pieces without detachable small parts and supervise young children.',
  },
  {
    id: 'counting-movement',
    title: 'Clap a Number, Make a Rhythm',
    pillar: 'Numeracy · Physical development',
    skill: 'Counting, rhythm and coordination',
    durationMinutes: 6,
    materials: ['A clear space to sit or stand. No equipment is needed.'],
    childIntro: 'Let us count with our hands! We can clap, tap our knees or move gently to make a pattern.',
    parentScript: ['“Watch me clap three times: one, two, three!”', '“Now you choose: shall we clap or tap our knees?”', '“Can you copy my pattern: clap, clap, tap?”'],
    steps: ['Sit or stand together on a clear, non-slip surface.', 'Clap slowly three times while counting aloud: one, two, three.', 'Invite your child to copy. If clapping is uncomfortable, tap knees or tap the palm gently.', 'Make a simple pattern, such as clap-clap-pause, and repeat it.', 'Let your child invent a pattern for you to copy. Finish when they are ready.'],
    example: 'You clap twice and tap your knees once: “Clap, clap, tap.” Your child copies the same three-part pattern.',
    ageAdaptations: {
      '2-3': 'Count up to three slow claps. Your child can watch, copy one clap or tap their knees.',
      '4-5': 'Count up to five claps or taps. Copy a simple pattern such as clap-tap-clap.',
      '6': 'Create a repeating pattern such as clap-clap-tap. Ask your child to continue it or invent a new one.',
    },
    outcome: 'Your child practises counting in order, noticing repeated patterns and coordinating gentle movements.',
    parentGuide: 'Keep the pace slow and playful. Sitting, watching or doing just one movement all count as taking part.',
    safetyNote: 'Keep movements gentle. Clear the floor, avoid jumping from furniture and stop if your child feels tired, dizzy or uncomfortable.',
  },
  {
    id: 'plant-watch',
    title: 'Look Closely at a Leaf',
    pillar: 'Science · Nature and curiosity',
    skill: 'Observation, describing and noticing differences',
    durationMinutes: 8,
    materials: ['A plant or tree visible from a safe place. A window view or a picture of a leaf also works.'],
    childIntro: 'A leaf has lots of little details. Let us look closely and describe what we can see.',
    parentScript: ['“What colour is this leaf?”', '“Is its edge smooth or does it have little bumps?”', '“What do you think a plant needs to keep growing?”'],
    steps: ['Choose a plant you can look at safely from indoors or a familiar garden area.', 'Look at one leaf together. Notice its colour, shape and size.', 'Compare it with another leaf if one is easily visible.', 'Ask what the plant might need to grow. Listen to your child’s idea.', 'Finish by saying one thing you noticed and inviting your child to notice one more.'],
    example: '“This leaf is green and long. That one is smaller and rounder. Both are leaves, but they do not look exactly the same.”',
    ageAdaptations: {
      '2-3': 'Look at one leaf or a picture. Name its colour and whether it is big or small.',
      '4-5': 'Compare two leaves. Ask what looks the same and what looks different.',
      '6': 'Ask your child to predict what a plant needs to grow, such as water and light. Explain that you can observe the plant again another day.',
    },
    outcome: 'Your child practises looking carefully, describing what they see and asking simple questions about living things.',
    parentGuide: 'You do not need to know every scientific answer. It is fine to say “I am not sure; let us find out together.” A picture or window view is just as useful.',
    safetyNote: 'Do not taste unknown plants, touch unknown insects or handle soil, fertiliser or garden chemicals. Keep the activity within a safe, supervised area.',
  },
  {
    id: 'kindness-noticing',
    title: 'Spot a Kind Thing Someone Did',
    pillar: 'Social learning · Empathy and boundaries',
    skill: 'Noticing helpful actions and understanding feelings',
    durationMinutes: 7,
    materials: ['No materials needed. Think of an ordinary moment from today.'],
    childIntro: 'Kindness is when someone helps, cares or treats another person thoughtfully. Let us notice a kind thing that happened.',
    parentScript: ['“I noticed someone helped carry a bag today. That was thoughtful.”', '“Can you remember a time someone helped you?”', '“How do you think that person felt? How did you feel?”'],
    steps: ['Share one simple, real example of someone being helpful or thoughtful.', 'Explain what made the action kind, such as helping without being asked or speaking gently.', 'Invite your child to remember a kind action they saw or received. They can also use your example.', 'Talk about how the people involved might have felt. There can be more than one answer.', 'If your child wants, think of one small helpful action they could choose to do today.'],
    example: '“When you picked up the book I dropped, that helped me. I felt glad. Thank you.” A child might suggest putting a toy back or bringing a clean cloth to a parent.',
    ageAdaptations: {
      '2-3': 'Show one example: “You gave me the toy. That was helpful.” Name the action and say thank you.',
      '4-5': 'Ask your child to remember one person who helped them. Talk about how it felt to receive help.',
      '6': 'Discuss two ways to help someone and ask why it is important to check whether the person wants help first.',
    },
    outcome: 'Your child practises noticing helpful behaviour, describing feelings and understanding that kindness includes respecting other people’s choices.',
    parentGuide: 'Model kindness without demanding hugs, kisses, sharing personal belongings or obedience. A child can be kind and still say no or set a boundary.',
    safetyNote: 'Never make kindness mean accepting unwanted touch, keeping unsafe secrets or obeying an unsafe request. Respect the child’s right to say no.',
  },
  {
    id: 'pattern-builder',
    title: 'Build a Clap-Tap Pattern',
    pillar: 'Early maths · Reasoning',
    skill: 'Recognising, copying and creating patterns',
    durationMinutes: 8,
    materials: ['No materials needed. You can use claps and knee taps instead of objects.'],
    childIntro: 'A pattern is something that repeats in the same order. Let us make one with sounds or movements.',
    parentScript: ['“Listen: clap, tap, clap, tap. What do you think comes next?”', '“Let us do it slowly together.”', '“Can you make a pattern for me to copy?”'],
    steps: ['Explain that a pattern repeats in the same order.', 'Make a simple pattern with your body: clap, tap, clap, tap.', 'Repeat it slowly and ask your child to join in.', 'Pause before the next movement and invite your child to show what comes next.', 'Swap roles: let your child invent a pattern and you copy it.'],
    example: 'Clap, tap, clap, tap … the next movement is clap. You can also use two large toys, placing them in an A-B-A-B order.',
    ageAdaptations: {
      '2-3': 'Use only two actions, such as clap and tap. Repeat them while your child watches or joins in.',
      '4-5': 'Make a four-action pattern such as clap-tap-clap-tap. Pause and ask what comes next.',
      '6': 'Create a longer pattern such as clap-clap-tap and ask your child to explain the repeating rule.',
    },
    outcome: 'Your child practises noticing repetition, predicting what comes next and creating a simple sequence.',
    parentGuide: 'If your child chooses a different movement, copy their idea. The goal is to explore repetition together, not to catch them out.',
    safetyNote: 'Body movements are the safest option. If using objects, choose large items without detachable parts. Avoid beads, coins, buttons, beans and other choking hazards.',
  },
  {
    id: 'gratitude-noticing',
    title: 'Remember One Good Moment',
    pillar: 'Wellbeing · Language and reflection',
    skill: 'Remembering experiences and expressing appreciation',
    durationMinutes: 5,
    materials: ['No materials needed.'],
    childIntro: 'Let us remember one moment from today that you liked, enjoyed or felt thankful for. It can be something very small.',
    parentScript: ['“One thing I liked today was hearing you laugh while we played.”', '“Was there one little moment you enjoyed today?”', '“Would you like to tell me, show me or draw it?”'],
    steps: ['Share one genuine moment you enjoyed today.', 'Give your child a little time to think. Do not rush to fill the silence.', 'Invite them to name, point to, act out or draw one moment they liked.', 'Listen and ask one gentle follow-up, such as “What did you like about that?” only if they seem interested.', 'If your child cannot think of a moment, share another example or end the activity kindly.'],
    example: '“I liked when we sang together.” Your child might say “the park”, point to a toy or choose not to answer.',
    ageAdaptations: {
      '2-3': 'Name one enjoyable moment for your child and invite them to point to something they liked. One answer is enough.',
      '4-5': 'Take turns sharing one small moment you enjoyed. Your child may draw it or act it out.',
      '6': 'Ask what made the moment special. Explain that it is okay to have a difficult day and still remember one small good moment.',
    },
    outcome: 'Your child practises remembering an experience and expressing what mattered to them. This is an invitation, not a demand to feel happy.',
    parentGuide: 'Do not use gratitude to dismiss sadness, fear, frustration or a real problem. If your child shares something difficult, listen and respond to that first.',
    safetyNote: 'Never insist that a child must feel happy or thankful. Allow them to skip the activity or talk about a difficult moment instead.',
  },
];

export function getDailyDiscovery(date = new Date()): DailyDiscovery {
  const dayOfYear = Math.floor(
    (Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) -
      Date.UTC(date.getFullYear(), 0, 1)) / 86_400_000,
  );
  const discovery = DISCOVERIES[((dayOfYear % DISCOVERIES.length) + DISCOVERIES.length) % DISCOVERIES.length];
  return {
    ...discovery,
    materials: [...discovery.materials],
    parentScript: [...discovery.parentScript],
    steps: [...discovery.steps],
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
    parentScript: [...item.parentScript],
    steps: [...item.steps],
    ageAdaptations: { ...item.ageAdaptations },
  }));
}
