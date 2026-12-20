import type { AgeBand } from './types.ts';

export interface VoiceOption {
  id: string;
  label: string;
  tone: string;
  description: string;
  sampleLine: string;
}

export interface LanguageOption {
  code: string;
  label: string;
  region: string;
  supportedNow: boolean;
  note: string;
}

export interface CharacterModule {
  id: string;
  title: string;
  virtue: string;
  shortDescription: string;
  learningObjective: string;
  ageAdaptations: Record<
    AgeBand,
    {
      storySeed: string;
      everydayExample: string;
      suggestedConversation: string;
    }
  >;
}

export interface BiblicalStory {
  id: string;
  title: string;
  virtueTag: string;
  scriptureInspiration: string;
  illustrationUrl: string | null;
  accentTone: 'amber' | 'sky' | 'sage' | 'ochre';
  shortSummary: string;
  narratives: Record<AgeBand, string>;
  simpleExplanation: string;
  everydayApplication: string;
  interactiveQuestions: string[];
  concludingMessage: string;
}

export const VOICE_OPTIONS: VoiceOption[] = [
  {
    id: 'Zephyr',
    label: 'Hannah',
    tone: 'Warm & Gentle',
    description: 'Soft, comforting storytelling voice ideal for bedtime and quiet talks.',
    sampleLine: 'Hello, my little friend! It is so lovely to talk with you today.',
  },
  {
    id: 'Aoede',
    label: 'Grace',
    tone: 'Bright & Kind',
    description: 'Cheerful, patient companion voice with clear enunciation for young ears.',
    sampleLine: 'Look how bright today is! Would you like to hear a kind story together?',
  },
  {
    id: 'Puck',
    label: 'Samuel',
    tone: 'Playful & Warm',
    description: 'Friendly, expressive voice great for interactive stories and curiosity.',
    sampleLine: 'Hi there, friend! I am Little Light. Tell me something happy from your day!',
  },
  {
    id: 'Kore',
    label: 'Naomi',
    tone: 'Calm & Steady',
    description: 'Reassuring, unhurried voice that helps children settle after big feelings.',
    sampleLine: 'Take a nice slow breath with me. You are safe, and I am right here listening.',
  },
  {
    id: 'Charon',
    label: 'David',
    tone: 'Gentle Grandfather',
    description: 'Warm, mellow voice suited for classic biblical storytelling.',
    sampleLine: 'Gather close, little one. Let me tell you a story about a shepherd and his little lamb.',
  },
];

export const LANGUAGE_OPTIONS: LanguageOption[] = [
  {
    code: 'en-GB',
    label: 'English (UK)',
    region: 'Available now',
    supportedNow: true,
    note: 'Clear, natural English with full real-time voice recognition and warm speech synthesis.',
  },
  {
    code: 'en-US',
    label: 'English (US)',
    region: 'Available now',
    supportedNow: true,
    note: 'Clear, natural English with full real-time voice recognition and warm speech synthesis.',
  },
  {
    code: 'yo-NG',
    label: 'Yorùbá',
    region: 'Planned (Phase 3)',
    supportedNow: false,
    note: 'Architecture ready. Enabled only once real-time child speech accuracy meets our safety bar.',
  },
  {
    code: 'ig-NG',
    label: 'Igbo',
    region: 'Planned (Phase 3)',
    supportedNow: false,
    note: 'Architecture ready. Enabled only once real-time child speech accuracy meets our safety bar.',
  },
  {
    code: 'ha-NG',
    label: 'Hausa',
    region: 'Planned (Phase 3)',
    supportedNow: false,
    note: 'Architecture ready. Enabled only once real-time child speech accuracy meets our safety bar.',
  },
  {
    code: 'pcm-NG',
    label: 'Nigerian Pidgin',
    region: 'Planned (Phase 3)',
    supportedNow: false,
    note: 'Architecture ready. Enabled only once real-time child speech accuracy meets our safety bar.',
  },
];

export const CHARACTER_MODULES: CharacterModule[] = [
  {
    id: 'respecting-parents',
    title: 'Respecting Parents & Caregivers',
    virtue: 'Honour & Listening',
    shortDescription: 'Listening with a willing heart while knowing feelings can still be shared respectfully.',
    learningObjective: 'Help children understand why caring grown-ups set safe boundaries and how to speak with warmth and honesty.',
    ageAdaptations: {
      '2-3': {
        storySeed: 'Little Bunny hears Mummy call for tidy-up time and hops over with listening ears.',
        everydayExample: 'Holding a parent’s hand near the road keeps us safe and happy.',
        suggestedConversation: 'Who helps keep you safe at home? How can we show them love today?',
      },
      '4-5': {
        storySeed: 'Toby wanted to keep building blocks, so he asked politely for two more minutes and then helped put them away.',
        everydayExample: 'Using gentle words even when we feel disappointed about stopping playtime.',
        suggestedConversation: 'When Mummy or Daddy asks you to stop playing, what makes it tricky? How can you tell them how you feel kindly?',
      },
      '6': {
        storySeed: 'Maya noticed her mum looked tired after cooking, so she cleared the table without being asked.',
        everydayExample: 'Balancing respect for family rules with speaking up politely when something feels unfair or confusing.',
        suggestedConversation: 'Why do you think parents make rules? How can you share your side of a story respectfully?',
      },
    },
  },
  {
    id: 'honesty',
    title: 'Honesty & Truthfulness',
    virtue: 'Truth',
    shortDescription: 'Telling the truth gently even when an accident happens and we feel worried.',
    learningObjective: 'Build courage to admit mistakes without shame, knowing truth builds trust.',
    ageAdaptations: {
      '2-3': {
        storySeed: 'Little Bear spilled his juice and said, "I spilled it!" Mummy smiled and got a cloth.',
        everydayExample: 'Saying "I broke the crayon" instead of hiding it.',
        suggestedConversation: 'If we spill water by accident, is it good to tell Mummy or hide? Telling the truth helps us fix it together!',
      },
      '4-5': {
        storySeed: 'Lila accidentally knocked over a favourite cup. Her tummy felt wobbly, yet she told her dad gently.',
        everydayExample: 'Telling the truth about a broken toy even when nervous someone might be upset.',
        suggestedConversation: 'Why does telling the truth sometimes feel scary? What helps us be brave and honest?',
      },
      '6': {
        storySeed: 'Noah found an extra marble in his pocket from his friend’s house and chose to return it the next day.',
        everydayExample: 'Understanding how small truths build deep trust with friends and family.',
        suggestedConversation: 'How does it feel when someone always tells you the truth? What can you say when you made a mistake?',
      },
    },
  },
  {
    id: 'sharing',
    title: 'Sharing',
    virtue: 'Generosity',
    shortDescription: 'Finding joy in taking turns and letting others join in the fun.',
    learningObjective: 'Encourage generous hearts while respecting that taking turns can take practice.',
    ageAdaptations: {
      '2-3': {
        storySeed: 'Two little squirrels share an acorn—one bite for you, one bite for me!',
        everydayExample: 'Rolling a ball back and forth with a friend or sibling.',
        suggestedConversation: 'Can we pretend to share a yummy apple? One piece for you, one for a friend!',
      },
      '4-5': {
        storySeed: 'Sam had a shiny red truck and noticed his sister looked sad, so they built a road for two trucks.',
        everydayExample: 'Setting a timer for turns when two children love the same toy.',
        suggestedConversation: 'Is it ever hard to share your favourite toy? How does it feel when a friend shares with you?',
      },
      '6': {
        storySeed: 'A young boy shared his small lunch of bread and fish, and Jesus turned it into enough for everyone.',
        everydayExample: 'Noticing someone left out at snack time or play and inviting them in.',
        suggestedConversation: 'When we share what we have, why does the joy often grow bigger instead of smaller?',
      },
    },
  },
  {
    id: 'kindness',
    title: 'Kindness',
    virtue: 'Gentle Love',
    shortDescription: 'Using warm words and helpful hands to brighten someone else’s day.',
    learningObjective: 'Practise everyday acts of thoughtfulness inspired by Jesus’ gentle care for everyone.',
    ageAdaptations: {
      '2-3': {
        storySeed: 'Little Chick gives a soft hug to Duckling who tripped in the grass.',
        everydayExample: 'Gentle hands with pets, babies, and friends.',
        suggestedConversation: 'What does a kind voice sound like? Can you show me your biggest kind smile?',
      },
      '4-5': {
        storySeed: 'Amara noticed a new child sitting alone at nursery and offered to share her crayons.',
        everydayExample: 'Helping pick up something someone dropped without waiting to be asked.',
        suggestedConversation: 'What is one tiny kind thing you could do for someone in your house today?',
      },
      '6': {
        storySeed: 'Even when others walked past, the Good Samaritan stopped to help someone nobody else noticed.',
        everydayExample: 'Speaking kindly about classmates even when they are not in the room.',
        suggestedConversation: 'How can kindness change a whole room when someone is having a hard day?',
      },
    },
  },
  {
    id: 'gratitude',
    title: 'Gratitude',
    virtue: 'Thankfulness',
    shortDescription: 'Noticing the good gifts around us and saying thank you from the heart.',
    learningObjective: 'Nurture a joyful habit of thanking family, helpers, and God for everyday blessings.',
    ageAdaptations: {
      '2-3': {
        storySeed: 'Little Fox says "Thank you!" for warm sunshine, soft blankets, and yummy porridge.',
        everydayExample: 'Saying thank you when handed a snack or a hug.',
        suggestedConversation: 'What is one yummy or cosy thing you are happy about today?',
      },
      '4-5': {
        storySeed: 'One thankful man came back to say thank you to Jesus with a giant joyful smile.',
        everydayExample: 'Naming three good things from the day before bedtime.',
        suggestedConversation: 'Who did something helpful for you today that you could thank?',
      },
      '6': {
        storySeed: 'Eli kept a little thankfulness jar and realised even rainy days had warm cocoa and good stories.',
        everydayExample: 'Appreciating effort behind a meal, a tidy home, or a friend’s patience.',
        suggestedConversation: 'Why does saying thank you make both the giver and the receiver feel warm inside?',
      },
    },
  },
  {
    id: 'forgiveness',
    title: 'Forgiveness',
    virtue: 'Grace & Peace',
    shortDescription: 'Letting go of angry feelings when someone says sorry, while keeping healthy boundaries.',
    learningObjective: 'Teach mercy and peacemaking without ignoring genuine hurt feelings.',
    ageAdaptations: {
      '2-3': {
        storySeed: 'Little Bear bumped Rabbit’s tower. Bear said "Sorry!" and they built it up together again.',
        everydayExample: 'Taking a deep breath and playing again after an accidental bump.',
        suggestedConversation: 'If a friend bumps you by accident and says sorry, what kind words can we say back?',
      },
      '4-5': {
        storySeed: 'Zoe felt cross when her brother tore her drawing, took time to calm down, and forgave him when he helped tape it.',
        everydayExample: 'Saying "I forgive you, please be careful next time."',
        suggestedConversation: 'When someone hurts our feelings, why is it okay to feel sad first before we forgive?',
      },
      '6': {
        storySeed: 'Jesus taught that forgiving from the heart frees us from carrying a heavy stone of anger all day.',
        everydayExample: 'Choosing peace with a friend after a misunderstanding while still communicating clearly.',
        suggestedConversation: 'Does forgiving someone mean what happened was okay, or does it mean choosing peace instead of staying angry?',
      },
    },
  },
  {
    id: 'patience',
    title: 'Patience',
    virtue: 'Calm Waiting',
    shortDescription: 'Waiting peacefully without fussing while good things take time to grow.',
    learningObjective: 'Give children playful, practical tools for waiting calmly in queues, turns, and routines.',
    ageAdaptations: {
      '2-3': {
        storySeed: 'Little Seed sleeps in the warm soil—wait, wait, wait—and then pops up a green leaf!',
        everydayExample: 'Waiting for warm soup to cool down with gentle breaths.',
        suggestedConversation: 'Can we count slowly to five together while we pretend our flower is growing?',
      },
      '4-5': {
        storySeed: 'Daniel waited patiently in line for the slide by spotting five blue things in the park.',
        everydayExample: 'Waiting quietly while a parent finishes a phone call or cooks dinner.',
        suggestedConversation: 'What is a fun game your brain can play while waiting for your turn?',
      },
      '6': {
        storySeed: 'Just as a farmer waits patiently for the harvest, learning a new skill like riding a bike takes steady tries.',
        everydayExample: 'Staying calm when a puzzle piece or drawing does not work on the first try.',
        suggestedConversation: 'What is something wonderful you learned that took a lot of patience?',
      },
    },
  },
  {
    id: 'managing-anger',
    title: 'Managing Anger',
    virtue: 'Self-Control',
    shortDescription: 'Noticing hot, prickly anger early and cooling it down safely without hurting anyone.',
    learningObjective: 'Validate anger as a real feeling while guiding safe, calm-body choices.',
    ageAdaptations: {
      '2-3': {
        storySeed: 'Little Lion felt a big roar coming, so he blew slowly like blowing out a birthday candle.',
        everydayExample: 'Squeezing a cushion or blowing out "candle breaths" instead of hitting.',
        suggestedConversation: 'When your tummy feels hot and grumpy, let’s practise blowing a big gentle bubble breath!',
      },
      '4-5': {
        storySeed: 'Kai’s tower fell down and he wanted to throw a block. Instead he stepped back, counted to four, and asked for help.',
        everydayExample: 'Using words like "I am really frustrated!" instead of shouting or pushing.',
        suggestedConversation: 'Where do you feel anger in your body—your hands, your tummy, or your face? What helps it cool down?',
      },
      '6': {
        storySeed: 'A gentle answer turns away big stormy feelings, giving everyone room to talk and solve the problem.',
        everydayExample: 'Taking a quiet two-minute pause before responding during a sibling disagreement.',
        suggestedConversation: 'What is the difference between feeling angry and acting mean? How can you stay the boss of your choices?',
      },
    },
  },
  {
    id: 'emotional-intelligence',
    title: 'Emotional Intelligence',
    virtue: 'Naming Feelings',
    shortDescription: 'Recognising happy, sad, worried, shy, and excited feelings in ourselves and others.',
    learningObjective: 'Expand emotional vocabulary so children feel understood and can express themselves clearly.',
    ageAdaptations: {
      '2-3': {
        storySeed: 'Sunny smiles when happy, raindrops fall when sad—all feelings are welcome to talk about.',
        everydayExample: 'Pointing to or naming "happy", "sad", "tired", or "scared".',
        suggestedConversation: 'How does your heart feel right now? Sunny, cloudy, bouncy, or sleepy?',
      },
      '4-5': {
        storySeed: 'Mia felt butterflies in her tummy on her first day at a new class—she learned that means brave-and-nervous.',
        everydayExample: 'Checking a friend’s face to see if they look excited or left out.',
        suggestedConversation: 'Can you feel two feelings at the same time, like excited and a little shy?',
      },
      '6': {
        storySeed: 'Jesus laughed with children, comforted the sad, and wept when his friend was hurting—showing every honest feeling matters.',
        everydayExample: 'Explaining what triggered a big feeling so a parent or teacher can help.',
        suggestedConversation: 'If your feelings were weather today, what kind of day would it be and why?',
      },
    },
  },
  {
    id: 'responsibility',
    title: 'Responsibility',
    virtue: 'Stewardship',
    shortDescription: 'Caring for our toys, spaces, and little jobs with pride and dependability.',
    learningObjective: 'Build joyful ownership of small daily tasks appropriate to each age.',
    ageAdaptations: {
      '2-3': {
        storySeed: 'Little Puppy puts his red ball back into the basket so nobody trips!',
        everydayExample: 'Putting shoes by the door or dropping a wrapper in the bin.',
        suggestedConversation: 'What little helper job makes you feel super proud at home?',
      },
      '4-5': {
        storySeed: 'Chloe remembered to water the little window plant every morning and watched it grow strong.',
        everydayExample: 'Tidying books before bedtime and putting dirty clothes in the basket.',
        suggestedConversation: 'How does taking care of small things show people they can count on you?',
      },
      '6': {
        storySeed: 'Being faithful with little jobs prepares us for bigger adventures as we grow.',
        everydayExample: 'Packing a school bag or feeding a family pet without needing five reminders.',
        suggestedConversation: 'What is a responsibility you have now that you could not do when you were three?',
      },
    },
  },
  {
    id: 'courage',
    title: 'Courage',
    virtue: 'Bravery',
    shortDescription: 'Taking small brave steps even when something feels new, dark, or unfamiliar.',
    learningObjective: 'Reassure children that courage does not mean never feeling scared—it means trying gently anyway.',
    ageAdaptations: {
      '2-3': {
        storySeed: 'Little Owl blinked in the dim bedroom, saw his night-light, and felt cosy and safe.',
        everydayExample: 'Saying hello to a friendly teacher or trying a new food.',
        suggestedConversation: 'What helps you feel cosy and brave when something is brand new?',
      },
      '4-5': {
        storySeed: 'Young David was small, yet he stood tall with a calm heart because he trusted God was with him.',
        everydayExample: 'Trying to swim, ride a scooter, or sleep in your own bed.',
        suggestedConversation: 'Tell me about a time you felt a little nervous, yet you tried anyway!',
      },
      '6': {
        storySeed: 'Courage can also mean speaking up kindly when someone is being teased or left out.',
        everydayExample: 'Admitting a mistake or standing by a friend who needs support.',
        suggestedConversation: 'Why does real courage often look quiet and gentle rather than loud?',
      },
    },
  },
  {
    id: 'helping-others',
    title: 'Helping Others',
    virtue: 'Service',
    shortDescription: 'Spotting ways to lend a hand to family, neighbours, and friends.',
    learningObjective: 'Inspire joyful helpfulness modeled on Jesus’ servant heart.',
    ageAdaptations: {
      '2-3': {
        storySeed: 'Little Duck carries a light napkin to the table—flap, flap, helper wings!',
        everydayExample: 'Handing a towel or carrying a light shopping item.',
        suggestedConversation: 'Who can you be a little helper for today?',
      },
      '4-5': {
        storySeed: 'Ben saw Grandma looking for her glasses and became a cheerful detective to help find them.',
        everydayExample: 'Helping a younger child tie a ribbon or pick up spilled blocks.',
        suggestedConversation: 'How does your heart feel right after you help someone without being asked?',
      },
      '6': {
        storySeed: 'Jesus showed that the greatest people are the ones who love looking out for others.',
        everydayExample: 'Writing a cheerful card for a neighbour or helping prepare dinner.',
        suggestedConversation: 'If you could invent a "Kindness Helper Day" for your family, what would you do?',
      },
    },
  },
  {
    id: 'respecting-boundaries',
    title: 'Respecting Boundaries',
    virtue: 'Safe & Kind Space',
    shortDescription: 'Listening when someone says "stop" and knowing our own body and space deserve respect too.',
    learningObjective: 'Reinforce mutual bodily autonomy, gentle play, and the right to say no to uncomfortable contact.',
    ageAdaptations: {
      '2-3': {
        storySeed: 'When Teddy says "No more tickles, please," we stop right away with a smile!',
        everydayExample: 'Stopping tickling or rough play immediately when someone says stop.',
        suggestedConversation: 'If a friend says "Stop, please," what should our hands do right away?',
      },
      '4-5': {
        storySeed: 'Ava asked, "May I have a hug?" before hugging her shy cousin, who preferred a happy high-five.',
        everydayExample: 'Knocking on closed doors, asking before borrowing, and honouring "no".',
        suggestedConversation: 'Just like we listen when others say stop, you can always say stop if a hug or game feels uncomfortable.',
      },
      '6': {
        storySeed: 'Respecting personal space and belongings shows real love and helps everyone feel safe together.',
        everydayExample: 'Asking before taking a sibling’s item and speaking to a trusted adult if anyone ignores your "no".',
        suggestedConversation: 'Why do healthy boundaries make friendships stronger and safer?',
      },
    },
  },
  {
    id: 'empathy',
    title: 'Empathy',
    virtue: 'Compassion',
    shortDescription: 'Imagining how another person feels inside and sitting kindly beside them.',
    learningObjective: 'Develop gentle perspective-taking and heartfelt care for others.',
    ageAdaptations: {
      '2-3': {
        storySeed: 'Puppy scraped his paw and cried. Kitten sat softly next to him until he felt better.',
        everydayExample: 'Checking "Are you okay?" when someone falls down.',
        suggestedConversation: 'If your friend drops their ice cream, how might their heart feel? What could we say?',
      },
      '4-5': {
        storySeed: 'Lucas remembered how lonely he felt at a new park, so he invited a quiet boy to play swings.',
        everydayExample: 'Noticing when a sibling or parent looks tired and speaking softly.',
        suggestedConversation: 'How can we tell what someone is feeling even before they say any words?',
      },
      '6': {
        storySeed: 'Compassion means feeling with someone and asking, "What would help them feel cared for right now?"',
        everydayExample: 'Standing up for a classmate who made a mistake in front of others.',
        suggestedConversation: 'Can you remember a time someone really understood how you felt? What did they do?',
      },
    },
  },
  {
    id: 'apologising',
    title: 'Apologising',
    virtue: 'Humble Repair',
    shortDescription: 'Saying a sincere sorry and asking how to help make things right again.',
    learningObjective: 'Teach heartfelt apologies focused on repair rather than shame.',
    ageAdaptations: {
      '2-3': {
        storySeed: 'Little Bear knocked down the blocks and said, "I’m sorry! Let’s build!"',
        everydayExample: 'Saying sorry with gentle eyes and offering a kind hand.',
        suggestedConversation: 'When we bump someone by accident, what two magic gentle words help fix it?',
      },
      '4-5': {
        storySeed: 'Hana snatched a marker, then paused and said, "I’m sorry I grabbed it. Can I wait my turn?"',
        everydayExample: 'Naming what we did and how we will help make it right.',
        suggestedConversation: 'What makes an apology feel really true and warm?',
      },
      '6': {
        storySeed: 'Saying sorry takes real humility and courage—it shows we care about the person more than winning.',
        everydayExample: 'Three-part repair: "I’m sorry for...", "I see it hurt you", "How can I help fix it?"',
        suggestedConversation: 'Why is it brave to say sorry even when nobody forced you to?',
      },
    },
  },
  {
    id: 'understanding-consequences',
    title: 'Understanding Consequences',
    virtue: 'Wise Choices',
    shortDescription: 'Thinking gently ahead about what might happen next before we act.',
    learningObjective: 'Connect everyday choices to natural outcomes with curiosity rather than fear.',
    ageAdaptations: {
      '2-3': {
        storySeed: 'If we pour water too fast, splash! If we pour slowly, it stays right in the cup.',
        everydayExample: 'Walking indoors keeps our knees safe from bumps.',
        suggestedConversation: 'What happens if we throw a bouncy ball near a glass cup? Let’s play ball outside instead!',
      },
      '4-5': {
        storySeed: 'Owen left his clay uncovered and it dried hard—next time he popped the lid on tight so it stayed soft!',
        everydayExample: 'Putting on a warm coat before going into the rain keeps us cosy.',
        suggestedConversation: 'Before we make a choice, we can ask our wise brain: "What happens next?"',
      },
      '6': {
        storySeed: 'Every choice is like planting a tiny seed—kind, careful seeds grow peaceful days.',
        everydayExample: 'Finishing tidy-up early leaves extra time for an evening story.',
        suggestedConversation: 'Tell me about a wise choice you made recently and what happened because of it!',
      },
    },
  },
  {
    id: 'following-instructions',
    title: 'Following Reasonable Instructions',
    virtue: 'Wisdom & Safety',
    shortDescription: 'Listening to helpful guidance from trusted adults while feeling free to ask curious questions.',
    learningObjective: 'Encourage cooperative listening for safety and teamwork—never blind obedience.',
    ageAdaptations: {
      '2-3': {
        storySeed: 'Mummy says "Stop at the kerb!" and Little Rabbit stops like a bright red traffic light.',
        everydayExample: 'Washing soapy hands before eating lunch.',
        suggestedConversation: 'Why do we wash our hands before eating? To keep our tummies happy and healthy!',
      },
      '4-5': {
        storySeed: 'Following the recipe steps with Dad helped the pancakes turn out fluffy and golden.',
        everydayExample: 'Listening to step-by-step safety rules at the swimming pool or kitchen.',
        suggestedConversation: 'If you don’t understand why a grown-up asked you to do something, is it okay to ask politely?',
      },
      '6': {
        storySeed: 'Teamwork works beautifully when everyone listens carefully—and safe adults always welcome honest questions.',
        everydayExample: 'Following teacher directions during a science craft while speaking up if anything feels unsafe.',
        suggestedConversation: 'How do you know when an instruction is there to help and protect you?',
      },
    },
  },
  {
    id: 'treating-others-fairly',
    title: 'Treating Others Fairly',
    virtue: 'Golden Rule',
    shortDescription: 'Treating every person with the same warmth and fairness we hope to receive.',
    learningObjective: 'Live out Jesus’ Golden Rule in play, games, and friendships.',
    ageAdaptations: {
      '2-3': {
        storySeed: 'Every teddy at the tea party gets a cup—nobody is left out!',
        everydayExample: 'Giving everyone a turn on the swing.',
        suggestedConversation: 'How does it feel when everyone gets a fair turn?',
      },
      '4-5': {
        storySeed: 'During hide-and-seek, Jonah made sure the smallest friend had an extra-fair counting head start.',
        everydayExample: 'Playing by the rules and welcoming quieter children into a game.',
        suggestedConversation: 'Jesus taught us to treat others the way we love to be treated. What does that look like at the playground?',
      },
      '6': {
        storySeed: 'Fairness means noticing what each person needs so everyone feels valued and included.',
        everydayExample: 'Splitting snacks evenly and refusing to join in when someone is being mocked.',
        suggestedConversation: 'When a game feels unfair, how can you suggest a fair solution kindly?',
      },
    },
  },
];

export const BIBLICAL_STORIES: BiblicalStory[] = [
  {
    id: 'good-samaritan',
    title: 'The Good Samaritan',
    virtueTag: 'Kindness & Compassion',
    scriptureInspiration: 'Luke 10:25–37',
    illustrationUrl: '/src/assets/images/story_good_samaritan_1797783440917.jpg',
    accentTone: 'amber',
    shortSummary: 'A gentle story about stopping to care for anyone who needs a helping hand.',
    narratives: {
      '2-3':
        'Once upon a time, a traveller tripped on a dusty road and got a big ouchie. Some people walked right past. Then a kind neighbour stopped, gave him cool water, bandaged his scrapes, and took him to a cosy bed to rest.',
      '4-5':
        'Jesus told a story about a traveller who got hurt along a quiet country road. Two busy people walked straight past without stopping. Then a traveller from another town saw him, felt gentle compassion in his heart, shared cool water, cleaned his scrapes, and made sure he had a safe place to rest.',
      '6':
        'When someone asked Jesus, "Who is my neighbour?", Jesus told the story of a traveller left hurt on a lonely road. Others hurried past, worrying about their own plans. Then a Samaritan—someone from a different community—stopped with genuine kindness, cared for his wounds, brought him to a safe inn, and paid for his care.',
    },
    simpleExplanation: 'Jesus was showing us that a true neighbour is anyone who chooses kindness and helps someone in need.',
    everydayApplication: 'We can be a Good Samaritan by noticing a lonely friend, helping pick up dropped toys, or bringing water to someone who is tired.',
    interactiveQuestions: [
      'How do you think the hurt traveller felt when the kind friend finally stopped?',
      'Who is someone you could show extra kindness to today?',
    ],
    concludingMessage: 'Every little act of kindness shines like a warm lantern in someone’s day.',
  },
  {
    id: 'noahs-ark',
    title: 'Noah’s Ark',
    virtueTag: 'Patience & Care',
    scriptureInspiration: 'Genesis 6–9',
    illustrationUrl: '/src/assets/images/story_noahs_ark_1797783438804.jpg',
    accentTone: 'sky',
    shortSummary: 'A cosy wooden boat, friendly animals two by two, and a bright rainbow promise.',
    narratives: {
      '2-3':
        'Noah built a big cosy wooden boat—tap, tap, tap! Two lambs, two doves, and two tall giraffes walked right inside before the rain went pitter-patter. Everyone stayed warm and dry until a bright rainbow shone in the sky!',
      '4-5':
        'Noah listened carefully and worked patiently for a long time to build a strong wooden boat called an ark. Two of every kind of animal—tiny birds, woolly lambs, and tall giraffes—came safely aboard. While rain fell outside, Noah cared for them warmly until a dove brought back a green olive leaf and a beautiful rainbow filled the sky.',
      '6':
        'Noah chose patience and faithfulness even when building a giant wooden ark took hard work day after day. Inside the ark, Noah’s family looked after every creature with gentleness through the long rain. When the waters calmed, a dove returned with a fresh olive leaf, and a glowing rainbow appeared as a promise of hope and care.',
    },
    simpleExplanation: 'Working patiently and caring for every living creature helps keep our world gentle and safe.',
    everydayApplication: 'Just like Noah cared for the animals and waited patiently, we can look after pets, plants, and keep going calmly on big tasks.',
    interactiveQuestions: [
      'If you were on Noah’s cosy boat, which animal would you love to look after?',
      'What colours can you name in the rainbow?',
    ],
    concludingMessage: 'Whenever you see a rainbow after rain, remember that hope and care are always shining.',
  },
  {
    id: 'lost-sheep',
    title: 'The Lost Sheep',
    virtueTag: 'Love & Value',
    scriptureInspiration: 'Luke 15:1–7',
    illustrationUrl: '/src/assets/images/story_lost_sheep_1797783439832.jpg',
    accentTone: 'sage',
    shortSummary: 'A loving shepherd searches meadows and hills to carry one tiny lamb safely home.',
    narratives: {
      '2-3':
        'A kind shepherd counted his fluffy lambs—one, two, three... oh! One little lamb wandered away! The shepherd looked high and low until he found the little lamb, popped it onto his shoulders, and smiled all the way home.',
      '4-5':
        'Jesus told a story about a gentle shepherd who loved every single one of his one hundred sheep. At bedtime, he noticed one little lamb was missing. Making sure the ninety-nine were safe, he walked over grassy hills calling its name until he found it, lifted it gently onto his shoulders, and celebrated with his friends.',
      '6':
        'To show how deeply precious every single person is, Jesus told of a shepherd with one hundred sheep. When just one wandered off and got lost, the shepherd did not say, "Ninety-nine is enough." He searched patiently through hills and bushes until he found the little lamb, carried it safely home on his shoulders, and rejoiced.',
    },
    simpleExplanation: 'Every single child and person is treasured, noticed, and deeply loved—nobody is ever too small to matter.',
    everydayApplication: 'We can reflect the shepherd’s heart by noticing if a quiet friend feels left out and welcoming them back into play.',
    interactiveQuestions: [
      'How did the little lamb feel riding safely on the shepherd’s shoulders?',
      'Have you ever lost a favourite toy and felt so joyful when you found it?',
    ],
    concludingMessage: 'You are wonderfully precious and loved, just like that treasured little lamb.',
  },
  {
    id: 'calming-the-storm',
    title: 'Jesus Calming the Storm',
    virtueTag: 'Peace & Courage',
    scriptureInspiration: 'Mark 4:35–41',
    illustrationUrl: '/src/assets/images/story_calm_storm_1797783441498.jpg',
    accentTone: 'sky',
    shortSummary: 'When wind and waves splash high, gentle words bring quiet peace to the water.',
    narratives: {
      '2-3':
        'Jesus and his friends were in a little wooden boat when the wind went whoosh and the waves went splash! His friends felt worried, so Jesus stood up and said gently, "Quiet, be still." And the water became calm and glassy.',
      '4-5':
        'One evening, Jesus and his friends sailed across a wide lake. Suddenly, gusty winds blew and bouncy waves rocked their wooden boat! His friends felt frightened and woke Jesus up. Jesus spoke calmly to the wind and waves, "Peace, be still." Right away, the wind hushed and the lake became smooth and peaceful.',
      '6':
        'As Jesus rested in a fishing boat with his friends, a sudden evening storm tossed waves against the sides. Feeling overwhelmed, his friends cried out for help. Jesus stood with quiet confidence and said, "Peace! Be still!" Immediately, the storm settled into gentle calm, reminding his friends they were never alone in scary moments.',
    },
    simpleExplanation: 'Even when things feel noisy, loud, or scary inside or outside, we can breathe deeply, ask for help, and find calm peace.',
    everydayApplication: 'When we feel stormy or worried, we can take three slow breaths and tell a trusted grown-up how we feel.',
    interactiveQuestions: [
      'Can we practise blowing like a big wind, and then making everything quiet and still?',
      'What helps your heart feel peaceful when a thunderstorm or loud noise happens?',
    ],
    concludingMessage: 'Peace can quiet even the biggest waves—let’s carry that calm heart with us today.',
  },
  {
    id: 'jesus-welcoming-children',
    title: 'Jesus Welcoming Little Children',
    virtueTag: 'Belonging & Joy',
    scriptureInspiration: 'Mark 10:13–16',
    illustrationUrl: null,
    accentTone: 'amber',
    shortSummary: 'Jesus pauses everything to welcome little children with open arms and warm smiles.',
    narratives: {
      '2-3':
        'Mummies and Daddies brought their little children to see Jesus. Some grown-ups said, "Not now, he is busy!" But Jesus smiled wide and said, "Let the little children come to me!" And he blessed them warmly.',
      '4-5':
        'One sunny day, parents brought their young children to meet Jesus. Some helpers thought Jesus was too busy for little kids and asked them to wait. Jesus gently stopped them and said, "Let the little children come right to me! They are so special and welcome." Then he smiled, listened to them, and blessed each one.',
      '6':
        'While crowds of adults gathered around Jesus, families brought young children hoping he would greet them. His helpers tried to turn the children away, thinking adults were more important. Jesus warmly disagreed, welcoming every child close and reminding everyone that a child’s open, trusting, curious heart is a wonderful gift.',
    },
    simpleExplanation: 'Children’s voices, questions, and feelings are always important and welcome.',
    everydayApplication: 'We can welcome younger children and friends with patience and warmth, just as Jesus did.',
    interactiveQuestions: [
      'What would you love to tell or show Jesus if you sat by him under an olive tree?',
      'How can we make sure little friends always feel welcome when we play?',
    ],
    concludingMessage: 'Your voice, your curiosity, and your kind heart are always cherished.',
  },
  {
    id: 'prodigal-son',
    title: 'The Welcoming Father',
    virtueTag: 'Forgiveness & Family Love',
    scriptureInspiration: 'Luke 15:11–32',
    illustrationUrl: null,
    accentTone: 'ochre',
    shortSummary: 'A gentle story about coming home after a mistake and being met with a warm hug.',
    narratives: {
      '2-3':
        'A young boy went far away and made a messy mistake. He felt sorry and walked back home. His daddy saw him coming, ran right out, and gave him the biggest warm welcome-home hug!',
      '4-5':
        'Jesus told a story about a son who left home and made poor choices until he felt lonely and sorry. He worried his father would stay cross with him, so he walked home slowly to say sorry. Before he even reached the gate, his father ran to meet him with a joyful hug and a warm family dinner.',
      '6':
        'A younger son decided to leave home and spent everything carelessly until he realised he had made a mistake and missed his family. Feeling nervous about apologising, he walked all the way back to say sorry honestly. His loving father spotted him from far away, ran out to embrace him, forgave him freely, and celebrated his return.',
    },
    simpleExplanation: 'When we make a mistake and come back with an honest sorry, real love welcomes us with grace and fresh starts.',
    everydayApplication: 'We never need to hide when we make a mistake—coming honestly to say sorry opens the door to forgiveness.',
    interactiveQuestions: [
      'Why do you think the son felt nervous walking back home?',
      'How does a warm hug help after we say sorry for a mistake?',
    ],
    concludingMessage: 'Mistakes are never the end of the story—honesty and love always make room for a fresh start.',
  },
  {
    id: 'david-and-goliath',
    title: 'David and Goliath',
    virtueTag: 'Courage & Calm Hearts',
    scriptureInspiration: '1 Samuel 17',
    illustrationUrl: null,
    accentTone: 'sage',
    shortSummary: 'A young shepherd discovers that small hands with a brave, calm heart can do big good.',
    narratives: {
      '2-3':
        'Little David was a young shepherd who played sweet music and cared for sheep. When a big loud giant tried to scare everyone, David stayed calm and brave, trusted God, and helped keep everyone safe!',
      '4-5':
        'David was the youngest brother in his family, used to caring quietly for sheep in green meadows. One day, a giant boastful soldier named Goliath made everyone feel scared. David didn’t need heavy armour—he stayed calm, trusted God to give him courage, and stepped forward bravely to help protect his people.',
      '6':
        'Everyone thought David was too young and small to help when the towering Goliath shouted threats across the valley. Instead of trying to wear someone else’s giant armour, David trusted the quiet skills he had practised as a shepherd and relied on God’s courage, showing that bravery comes from a steady heart, not from being the biggest.',
    },
    simpleExplanation: 'You do not have to be the biggest or loudest person to be brave and helpful.',
    everydayApplication: 'Even small children can show big courage—trying something new, telling the truth, or standing up kindly for a friend.',
    interactiveQuestions: [
      'What makes someone truly brave—being super tall, or having a steady, kind heart?',
      'What is something small that you do really well?',
    ],
    concludingMessage: 'Even the smallest lantern brings bright courage into a big room.',
  },
  {
    id: 'golden-rule',
    title: 'The Golden Rule',
    virtueTag: 'Fairness & Empathy',
    scriptureInspiration: 'Matthew 7:12 & Luke 6:31',
    illustrationUrl: null,
    accentTone: 'amber',
    shortSummary: 'Jesus’ simple golden secret for happy friendships: treat others the way you love to be treated.',
    narratives: {
      '2-3':
        'Jesus shared a sparkling golden rule! If you love gentle hugs, share gentle hands. If you love kind words, speak kind words. Treat your friends the sweet way you like to be treated!',
      '4-5':
        'One day on a sunny hillside, Jesus taught people a simple rule that shines like gold: "Do to others as you would love them to do to you." If we like being listened to, included in games, and spoken to gently, we can give that very same kindness first.',
      '6':
        'Jesus summed up so much wisdom into one bright, memorable teaching we call the Golden Rule: treat every person with the same patience, fairness, and care you would hope for yourself. When we pause and ask, "How would I feel in their shoes?", it becomes much easier to choose kindness.',
    },
    simpleExplanation: 'Before we speak or act, we can imagine how it would feel if someone did that to us.',
    everydayApplication: 'Try the Golden Rule today: share a turn first, say a kind compliment, or invite someone new to play.',
    interactiveQuestions: [
      'How do you love your friends to speak to you when you are playing together?',
      'What is one Golden Rule idea you can try with your family today?',
    ],
    concludingMessage: 'When we live by the Golden Rule, kindness bounces back and forth like warm sunshine.',
  },
];

export const SAFEGUARDING_POLICY_PRINCIPLES = [
  'Verifiable parental consent is required before any child conversation begins.',
  'Zero raw audio storage by default — voice streams are processed live and discarded.',
  'Independent safeguarding checks run separately from the AI personality prompt.',
  'Zero ads, zero in-app purchases, zero external social chat, and zero requests for private details.',
  'Children are always encouraged to express disagreement, discomfort, or fear safely.',
  'If a child discloses abuse or harm involving a caregiver, Little Light responds calmly, reassures them they are not in trouble, never promises secrecy, and follows a careful escalation workflow without exposing the child to an implicated caregiver.',
];

export interface VisualCardDefinition {
  id: string;
  title: string;
  caption: string;
  category: 'church' | 'school' | 'play' | 'nature' | 'bedtime' | 'story';
  imageUrl: string;
  whenToUse: string;
}

export const VISUAL_CARDS: VisualCardDefinition[] = [
  {
    id: 'sunday_church',
    title: 'Happy Sunday & Church Friends',
    caption: 'Singing songs, sharing smiles, and hearing kind stories together',
    category: 'church',
    imageUrl: '/src/assets/images/card_sunday_church_1797784533302.jpg',
    whenToUse: 'Use on Sundays or whenever the child mentions church, Sunday school, singing, praying, or Bible friends.',
  },
  {
    id: 'school_learning',
    title: 'School & Playtime Discoveries',
    caption: 'Colours, counting, painting, and learning new things at school',
    category: 'school',
    imageUrl: '/src/assets/images/card_school_learning_1797784533311.jpg',
    whenToUse: 'Use during weekday after-school hours or whenever discussing nursery, school, teacher, letters, numbers, shapes, or drawings.',
  },
  {
    id: 'animal_friends',
    title: 'Meadow Animal Friends',
    caption: 'A fluffy lamb, a happy puppy, a yellow duckling, and a gentle bunny!',
    category: 'play',
    imageUrl: '/src/assets/images/card_animal_friends_1797784534505.jpg',
    whenToUse: 'Use when a child is quiet/shy to play "Guess the Animal Sound!", count animals together, or spark playful chatter.',
  },
  {
    id: 'nature_wonder',
    title: 'Sunflowers & Butterflies',
    caption: 'Look closely—can you spot the tiny red ladybug and two butterflies?',
    category: 'nature',
    imageUrl: '/src/assets/images/card_nature_wonder_1797784536115.jpg',
    whenToUse: 'Use when talking about nature, God’s creation, colours, outdoor play, weather, or playing a gentle "I Spy" picture game.',
  },
  {
    id: 'bedtime_stars',
    title: 'Cosy Stars & Evening Peace',
    caption: 'Twinkling stars, a smiling moon, and warm thankfulness before sleep',
    category: 'bedtime',
    imageUrl: '/src/assets/images/card_bedtime_stars_1797784538837.jpg',
    whenToUse: 'Use in the evening/bedtime hours when winding down, naming happy moments from the day, or feeling sleepy.',
  },
  {
    id: 'good_samaritan',
    title: 'The Good Samaritan',
    caption: 'Stopping with a kind heart to help a friend along the road',
    category: 'story',
    imageUrl: '/src/assets/images/story_good_samaritan_1797783440917.jpg',
    whenToUse: 'Use when telling The Good Samaritan or talking about helping someone in need and kindness.',
  },
  {
    id: 'noahs_ark',
    title: 'Noah’s Ark & the Rainbow',
    caption: 'Two woolly lambs, doves, a giraffe, and a bright rainbow promise',
    category: 'story',
    imageUrl: '/src/assets/images/story_noahs_ark_1797783438804.jpg',
    whenToUse: 'Use when telling Noah’s Ark, talking about rainbows, rain, animals, or caring patiently for others.',
  },
  {
    id: 'lost_sheep',
    title: 'The Gentle Shepherd & Little Lamb',
    caption: 'Carried safely home on the shepherd’s shoulders',
    category: 'story',
    imageUrl: '/src/assets/images/story_lost_sheep_1797783439832.jpg',
    whenToUse: 'Use when telling The Lost Sheep or reassuring a child how deeply loved and precious they are.',
  },
  {
    id: 'calming_storm',
    title: 'Peace on the Calm Water',
    caption: 'Golden sunshine breaking gently over peaceful blue waves',
    category: 'story',
    imageUrl: '/src/assets/images/story_calm_storm_1797783441498.jpg',
    whenToUse: 'Use when telling Jesus Calming the Storm or helping a child take slow calm breaths when worried or cross.',
  },
];

