// The guide behind the Baby page: leaps, the week by week guide, firsts, play ideas, short reads, a daily
// encouragement, the Australian vaccination schedule, awake times for sleep, and the WHO growth standards.
// Written for this app in plain words from public guidance (Raising Children Network, healthdirect, Red Nose,
// NSW Health, the National Immunisation Program, ASCIA, WHO). General information, not advice about any one baby.
// Weeks and leaps count from the due date or the birthday, as chosen on the Baby page (Settings).
window.NURSERY_GUIDE = (function () {
  'use strict';

  // ---------- leaps ----------
  // Ten leaps and one clingy phase, as the Sprouty app counts them (eleven in all). from and to are weeks of age.
  // The dates are a rough guide: every baby is different, and the research on exactly when fussy phases happen is
  // mixed. They are here so a hard week makes a bit more sense, not as a timetable.
  var LEAPS = [
    { n: 1, from: 4.5, to: 5.5, title: 'Senses switch on',
      what: '{Her} senses are sharpening fast. {She} takes in more of what {she} sees, hears, smells and feels, and {her} gut is maturing too. It can be a lot for a small person to take in.',
      signs: ['Cries more and is harder to settle', 'Wants to be held most of the time', 'Feeds more often', 'Shorter, lighter sleeps', 'Startles more easily'],
      skills: ['Looks at things for longer', 'First real smiles (often 6 to 8 weeks)', 'More interest in faces and bold patterns', 'Real tears when crying'],
      help: ['Lots of skin-to-skin and holding', 'Feed when {she} asks', 'Keep the room calm: dim light, less noise', 'Rock, sway or use white noise', 'Rest when you can and say yes to help'] },
    { n: 2, from: 7.5, to: 9.5, title: 'Spotting patterns',
      what: '{She} starts noticing simple patterns: {her} own hands, shapes, light and shade, the rise and fall of your voice. {Her} world is becoming less of a blur.',
      signs: ['Clingy and wants more cuddles', 'Wants to feed more', 'Sleeps less well', 'Fussy or teary for no clear reason'],
      skills: ['Discovers {her} hands and stares at them', 'Holds {her} head steadier', 'Follows moving things with {her} eyes', 'Makes short sounds like ah and oo', 'Swipes at things nearby'],
      help: ['Give {him} faces and bold patterns to look at', 'Let {him} watch {her} hands (it is play)', 'Talk and sing in a sing-song voice', 'Short tummy times through the day', 'Extra cuddles when {she} is out of sorts'] },
    { n: 3, from: 11.5, to: 12.5, title: 'Smooth moves',
      what: '{Her} movements, looking and sounds get smoother and more controlled. Jerky movements start to give way to more deliberate ones.',
      signs: ['Clingy and cranky', 'Wants more feeds', 'Sleep changes for a few days', 'Sucks {her} fist or thumb more'],
      skills: ['Smoother arm and leg movements', 'Follows things smoothly with {her} eyes', 'Turns {her} head toward sounds', 'Squeals and gurgles', 'Brings {her} hands to {her} mouth on purpose'],
      help: ['Copy {her} sounds and pause for {him} to answer', 'Soft toys and rattles to swipe at', 'Change {her} position: tummy, side and held upright', 'Gentle bouncing and swaying games'] },
    { n: 4, from: 14.5, to: 19.5, title: 'Cause and effect',
      what: '{She} starts to understand short sequences: shake the rattle and it makes a noise. This is often the longest leap, and it often lines up with the four month sleep changes.',
      signs: ['A long fussy patch, often a few weeks', 'More night waking and shorter naps', 'Distracted feeds, pulling off to look around', 'Clingy and wants you close'],
      skills: ['Grabs and shakes toys', 'Rolls from tummy to back', 'Laughs out loud', 'Puts everything in {her} mouth', 'Babbles strings of sounds'],
      help: ['Toys that do something when {she} moves them', 'Plenty of floor time to practise rolling', 'Feed in a quiet, dim room if {she} is distracted', 'Keep naps and bedtime calm and the same each day', 'Be patient with yourself: this one is long'] },
    { n: 5, from: 22.5, to: 26.5, title: 'Near and far',
      what: '{She} learns that people and things can be close or far away, and that you can leave. This is often when separation worries begin.',
      signs: ['Cries when you leave the room', 'Wary of people {she} doesn\u2019t know', 'Clingy and wants to be carried', 'Sleep trouble', 'Fussy with food if solids have started'],
      skills: ['Understands distance', 'Moves or stretches toward things {she} wants', 'Sits with some help', 'Drops things and watches them fall', 'Babbles ba and da'],
      help: ['Play peekaboo: you go away and you always come back', 'Tell {him} when you are going and when you are back', 'A safe patch of floor to explore', 'Let {him} hold, drop and pick things up', 'Keep familiar people around'] },
    { n: 'F', from: 28.5, to: 31.5, title: 'A clingy phase', clingy: true,
      what: 'Not a leap as such, but many babies go through a clingier patch at around 6 to 8 months, often tied in with all the new things they can do.',
      signs: ['Cries more and is upset more easily', 'Wants to be held and looks for you more', 'Big reaction when a familiar person leaves', 'Finds it hard to be alone, even briefly', 'Wary of new people and places'],
      skills: ['Looks for a toy you hide', 'Gets around by rolling, shuffling or crawling', 'Sits steadier', 'Knows familiar people well'],
      help: ['Stay close and calm', 'Make goodbyes short and predictable', 'Hide a toy under a cloth and let {him} find it', 'A safe floor space so {she} can move at {her} own pace', 'Check for other causes too: hunger, tiredness, teeth or feeling unwell'] },
    { n: 6, from: 33.5, to: 37.5, title: 'Sorting into groups',
      what: '{She} starts sorting the world into groups: animals, foods, soft things, hard things, people {she} knows. Lots of looking, feeling and comparing.',
      signs: ['Clingy and shy', 'Wants to be close to you', 'Sleep and feeding changes', 'Moody: happy one minute, upset the next'],
      skills: ['Studies things closely, turning them over', 'Takes things apart', 'Recognises familiar people and animals in books', 'May point', 'Crawls well or pulls up to stand'],
      help: ['Name what {she} sees: soft, dog, ball', 'Simple picture books', 'Safe things with different textures', 'Containers to fill and empty'] },
    { n: 7, from: 41.5, to: 46.5, title: 'Doing things in order',
      what: '{She} learns that things happen in steps: put the block in, take it out, do it again. {She} starts to copy the order of everyday routines.',
      signs: ['Clingy and wants you nearby', 'Frustrated when things don\u2019t work', 'Sleep changes'],
      skills: ['Puts things into containers and takes them out', 'Stacks a couple of blocks', 'Points to show you things', 'Follows simple requests', 'May walk along furniture'],
      help: ['Stacking and posting toys', 'Talk through routines step by step', 'Give {him} words for the steps: first socks, then shoes', 'Patience with frustration, and help when {she} asks'] },
    { n: 8, from: 50.5, to: 54.5, title: 'Little plans',
      what: '{She} starts doing things with a goal in mind: helping to get dressed, eating without help, tidying a toy away. {She} has opinions about how things should go.',
      signs: ['Clingy', 'Tantrums may start', 'Wants to do it alone', 'Sleep changes'],
      skills: ['Helps with dressing', 'Self-feeds with fingers or a spoon', 'First steps, often around now', 'First words'],
      help: ['Let {him} help with small jobs', 'Offer two choices', 'Keep routines predictable', 'Praise the trying, not just the result'] },
    { n: 9, from: 59.5, to: 64.5, title: 'Bending the rules',
      what: '{She} works out that there is more than one way to do things, and tests where the limits are. Pretend play starts.',
      signs: ['Tests limits', 'More tantrums', 'Clingy', 'Sleep changes'],
      skills: ['Pretend play, like a phone to {her} ear', 'Uses things for what they are for', 'More words', 'Understands no (and tests it)'],
      help: ['Calm, consistent limits', 'Name {her} feelings', 'Pretend play together', 'Give {him} safe ways to say yes'] },
    { n: 10, from: 70.5, to: 75.5, title: 'The bigger picture',
      what: '{She} starts to see that {she} is part of a family with its own ways of doing things, and to notice that other people have feelings too.',
      signs: ['Clingy', 'Strong feelings and defiance', 'Sleep changes'],
      skills: ['More independent', 'Knows the rules of the house', 'Starts joining words', 'Helps with simple jobs', 'Comforts someone who is upset'],
      help: ['Routines and a few simple rules', 'Praise effort', 'Words for feelings', 'Lots of play together'] }
  ];

  // ---------- awake times ----------
  // How long most babies manage awake between sleeps, by age in weeks (to = up to that age), the usual number of
  // naps, and sleep in 24 hours. General guidance only; the app also learns from the sleeps you log.
  var WAKE = [
    { to: 4, lo: 35, hi: 60, naps: '4 to 6', day: '14 to 17 hours' },
    { to: 8, lo: 45, hi: 75, naps: '4 to 5', day: '14 to 17 hours' },
    { to: 12, lo: 60, hi: 90, naps: '4 to 5', day: '14 to 17 hours' },
    { to: 16, lo: 75, hi: 120, naps: '4', day: '12 to 16 hours' },
    { to: 26, lo: 105, hi: 150, naps: '3 to 4', day: '12 to 16 hours' },
    { to: 39, lo: 120, hi: 180, naps: '2 to 3', day: '12 to 15 hours' },
    { to: 52, lo: 150, hi: 240, naps: '2', day: '12 to 15 hours' },
    { to: 78, lo: 180, hi: 300, naps: '1 to 2', day: '11 to 14 hours' },
    { to: 999, lo: 300, hi: 360, naps: '1', day: '11 to 14 hours' }
  ];

  // ---------- what is usual at each age (the Stats tab) ----------
  // Rough ranges for babies of the same age, to = up to that age in weeks. Total sleep, naps and awake times come from
  // WAKE above. longest = the longest unbroken sleep in hours; feeds = breast and bottle feeds in 24 hours together
  // (breastfed babies sit at the high end); ml = a bottle, in mL. Published ranges, not targets: plenty of healthy
  // babies sit outside them, and the app never calls one a problem.
  var STATS = [
    { to: 2,   longest: [2, 4],   feeds: [8, 12], ml: [45, 90] },
    { to: 4,   longest: [2, 5],   feeds: [7, 12], ml: [60, 120] },
    { to: 8,   longest: [3, 6],   feeds: [6, 12], ml: [90, 150] },
    { to: 12,  longest: [3, 7],   feeds: [5, 10], ml: [120, 180] },
    { to: 17,  longest: [4, 8],   feeds: [5, 9],  ml: [120, 180] },
    { to: 26,  longest: [5, 9],   feeds: [4, 8],  ml: [150, 240] },
    { to: 39,  longest: [6, 10],  feeds: [4, 7],  ml: [180, 240] },
    { to: 52,  longest: [7, 11],  feeds: [3, 6],  ml: [180, 240] },
    { to: 999, longest: [8, 12],  feeds: [2, 5],  ml: [150, 240] }
  ];

  // ---------- week by week ----------
  // Weeks 0 to 52 by completed weeks of age, then months 13 to 36. Each is
  // [headline, body and brain, movement, talking and people, something to try].
  var WEEKS = [
    ["Hello, world", "{She} sleeps most of the day and night, about 16 to 18 hours in short stretches. {Her} tummy is tiny, so {she} feeds often: 8 to 12 times in 24 hours is normal.", "Moves in reflexes: the startle, gripping your finger, and turning toward a touch on the cheek.", "{She} already knows your voice and smell. {She} sees best at about 20 to 30 cm, the distance to your face during a feed.", "Feed on early hunger cues like rooting and hands to mouth, before crying starts. Skin-to-skin helps you both settle."],
    ["Getting to know each other", "Most babies are back to birth weight by 10 to 14 days. The cord stump usually drops off in the first couple of weeks.", "Lifts {her} head for a moment when lying on your chest.", "May turn toward your voice and calm when you talk softly.", "Tummy time on your chest counts. For sleep, always on {her} back, in {her} own cot or bassinet."],
    ["Growth spurt time", "Many babies have a growth spurt around now and want to feed more for a day or two.", "Kicks and stretches more. The grasp is strong.", "Studies faces closely, especially eyes.", "Evening cluster feeds are normal. Rest when {she} sleeps if you can."],
    ["A little more awake", "Awake times get a little longer, though most are still under an hour.", "May lift and turn {her} head during tummy time.", "Looks at you during feeds and quietens when you talk.", "Give {him} something to look at: your face, or black and white patterns."],
    ["Settling into a rhythm", "Crying often builds over these weeks and tends to peak around 6 to 8 weeks before easing.", "Head control is still wobbly, so support {her} head and neck.", "Makes small throaty sounds as well as crying.", "Try a short wind-down before sleep: feed, cuddle, nappy, bed."],
    ["Senses sharpening", "A busy week for {her} brain. You might notice more fussing and more feeds.", "Movements start to look a little smoother.", "Real smiles often arrive between 6 and 8 weeks. Watch for the first one.", "Hold {him} close and keep things calm if {she} seems overwhelmed."],
    ["First smiles", "{She} may be awake and alert for longer, often in the mornings.", "Holds {her} head up briefly during tummy time.", "Smiles at faces and voices, and coos: ooh and aah.", "When {she} coos, coo back and wait. It's {her} first conversation."],
    ["Finding a rhythm", "Day and night start to sort themselves out, with slightly longer stretches at night.", "Lifts {her} head higher during tummy time.", "Coos more and follows you with {her} eyes.", "Keep days bright and busy, and nights dark, quiet and boring."],
    ["Spotting patterns", "{She} starts to notice shapes, patterns and {her} own hands.", "Opens and closes {her} hands and may bat at things.", "Answers you with coos and vowel sounds.", "Hold a toy 20 to 30 cm away and move it slowly side to side for {him} to follow."],
    ["Hands discovered", "Those hands are fascinating. Watching them is how {she} learns they belong to {him}.", "Brings {her} hands together and to {her} mouth.", "Smiles more easily and 'talks' when you talk.", "Give {him} time on {her} back to watch and wave {her} hands."],
    ["Stronger every day", "{Her} neck is getting stronger, so {her} head bobs less when held upright.", "Pushes up a little on {her} forearms during tummy time.", "Gurgles and smiles to get your attention.", "Little and often tummy time: a few minutes, a few times a day."],
    ["Gurgles and giggles", "Some babies start to sleep a longer first stretch at night.", "Kicks strongly and may roll partway onto {her} side.", "May start to chuckle.", "Read to {him}. Your voice and the rhythm matter more than the story."],
    ["Smoother moves", "Movements become smoother and more on purpose.", "Holds {her} head steady when held upright.", "Turns toward sounds and voices.", "Copy {her} sounds, then pause so {she} can answer."],
    ["Three months", "For most babies, crying is easing by now.", "Swipes at dangling toys and may catch one.", "Squeals, laughs and knows familiar people.", "Give {him} a light rattle to hold and shake."],
    ["Reaching out", "{She} is learning that what {she} does makes things happen.", "Reaches for toys with both hands.", "Laughs out loud.", "Toys that rattle or crinkle when moved are perfect now."],
    ["Busy hands", "A longer fussy patch often starts around now, along with sleep changes.", "Holds things and brings them to {her} mouth.", "Babbles strings of sounds.", "Keep naps and bedtime calm and the same each day."],
    ["Four month changes", "Sleep often changes around 4 months, with more waking for a while. It's a sign {her} sleep is maturing.", "Rolls from tummy to back (some sooner, some later).", "Loves playing with people and may cry when the fun stops.", "Once {she} shows signs of rolling, stop wrapping with arms in. Use a safe baby sleeping bag."],
    ["Push-ups", "Lots of practice happening, often in the middle of the night.", "Pushes up on straight arms when on {her} tummy.", "Wriggles with excitement when {she} sees you.", "Plenty of floor time on a play mat."],
    ["Everything in the mouth", "Mouthing is how {she} explores. Dribbling is common and doesn't always mean teeth.", "May grab {her} feet when on {her} back.", "Babbles with expression, as if chatting.", "Check toys are bigger than {her} mouth and have no small parts."],
    ["Curious about everything", "Feeds get distracted: there's so much to see.", "Reaches straight for what {she} wants.", "Laughs at funny faces and noises.", "If {she} keeps pulling off, feed in a quiet, dim room."],
    ["Getting stronger", "Many babies have about doubled their birth weight between 4 and 6 months.", "Takes some weight on {her} legs when held standing.", "Knows familiar faces from across the room.", "Gentle bouncing games on your lap."],
    ["Rolling over", "{She} may get stuck rolling one way and not the other for a while.", "May roll from back to tummy.", "Blows raspberries and tries new sounds.", "Always keep a hand on {him} on the change table or a bed."],
    ["Near and far", "{She} starts to understand distance, and that you can go away.", "Sits with help and leans forward on {her} hands.", "May get upset when you leave the room.", "Play peekaboo: you go away and you always come back."],
    ["Getting ready for food", "Signs of readiness for solids usually come around 6 months (and not before 4): good head control, sitting with help, and interest in your food.", "Rocks and twists to reach things.", "Watches your mouth when you talk.", "Talk with your child and family health nurse about starting solids."],
    ["Sitting up", "{She} can see so much more of the world sitting up.", "Sits for a moment without support.", "Turns when you say {her} name.", "Sit {him} among cushions and stay close."],
    ["Babble, babble", "Lots of sound practice: listen for new ones each day.", "Passes a toy from one hand to the other.", "Babbles ba-ba and da-da (not meaning anyone yet).", "Name what {she} looks at, over and over."],
    ["Six months", "Around 6 months, iron-rich solids join breastmilk or formula. Common allergy foods like egg and peanut are best started in the first year.", "Sits with less help and may rock on hands and knees.", "Loves looking at the baby in the mirror.", "Offer sips of water from a cup at meals."],
    ["On the move", "{She} may start shuffling, rolling or creeping to get places.", "Gets around any way {she} can.", "Copies sounds and tones of voice.", "Baby-proof: cords, stairs, heaters and small things."],
    ["Little explorer", "{She} wants to touch everything.", "Rakes small things toward {him} with {her} fingers.", "Uses {her} voice to get your attention.", "Let {him} explore safe textures: a wooden spoon, a cloth, a cold cup."],
    ["A clingy patch", "Many babies go through a clingier patch around 6 to 8 months.", "Gets up onto hands and knees.", "May be wary of new people.", "Give {him} time to warm up to visitors from your arms."],
    ["Crawling (or not)", "Some babies crawl now, some much later, and some skip crawling altogether.", "Moves forward on tummy or bottom.", "Listens closely when you talk.", "Put a toy just out of reach during floor play."],
    ["Out of sight, still there", "{She} learns that things still exist when {she} can't see them.", "Sits steadily and turns to reach.", "Looks for a toy you hide under a cloth.", "Play hide the toy, starting with a corner peeking out."],
    ["Fingers and thumbs", "Fine finger skills take off.", "Starts picking things up between thumb and fingers.", "Shouts and babbles to join in.", "Soft finger foods are great practice (cut small and soft)."],
    ["Sorting things out", "{She} starts to group things: soft and hard, big and small, people and animals.", "Pulls up on furniture or your legs.", "Understands a few words like bath or bottle.", "Simple picture books: point and name."],
    ["Pulling up", "Standing is a big new view of the world.", "Pulls to stand holding furniture.", "Knows {her} name well.", "Low, stable furniture to pull up on. Secure anything that could tip."],
    ["Understanding words", "{She} understands far more than {she} can say.", "Crawls or shuffles well.", "Understands no (and may test it).", "Keep instructions short: one step at a time."],
    ["Nine months", "A lot has changed since birth. Many babies have about tripled their birth weight by 12 months.", "Sits steadily and may stand holding on.", "Plays pat-a-cake and copies actions.", "Clapping songs and simple action rhymes."],
    ["Little copycat", "{She} learns by copying you.", "Bangs two toys together.", "Copies clapping and other simple actions.", "Do something simple and let {him} copy it."],
    ["Cruising", "Walking along furniture is common now.", "Steps sideways holding on.", "Babbles with real conversation rhythm.", "Clear a path along the couch for cruising."],
    ["Points and gestures", "Pointing is a big step for talking.", "Picks up tiny things with a neat pincer grip.", "Points at things {she} wants or is interested in.", "When {she} points, name the thing: yes, a bird!"],
    ["Finger foods", "Gagging is normal while {she} learns new textures. It's different from choking, which is silent.", "Eats finger foods without help.", "May say mama or dada.", "Sit {him} up for meals and stay close."],
    ["Doing things in order", "{She} starts to follow simple sequences and routines.", "Puts things into containers and takes them out.", "Follows simple requests with gestures.", "Posting games: a box with a hole and a few blocks."],
    ["Stacks and posts", "Lots of in, out, on and off.", "Stacks two blocks.", "Shakes head for no.", "Give words for actions: in, out, up, down."],
    ["Mama, dada", "First words often come between 10 and 14 months.", "Stands for a moment on {her} own.", "Says mama or dada and means you.", "Celebrate every word attempt."],
    ["Standing tall", "Balance is improving every day.", "Stands alone for a few seconds.", "Understands give me and where's.", "Let {him} go barefoot inside to feel the floor."],
    ["Following directions", "{She} understands simple requests without gestures.", "May take a step or two holding your hands.", "Waves bye-bye.", "Ask {him} to fetch a toy: where's the ball?"],
    ["Busy, busy", "Days are full of practising new skills.", "Climbs onto low things.", "Uses gestures to ask for things.", "Make a safe low climbing spot with cushions."],
    ["Problem solver", "{She} tries new ways when something doesn't work.", "Turns pages of a board book.", "Recognises familiar people in photos.", "Make a photo book of family to look at together."],
    ["Almost walking", "Many babies walk between 12 and 15 months, and up to 18 months is still normal.", "May take first steps.", "Says a word or two.", "Push toys help with balance."],
    ["Little helper", "{She} loves to help and do things {her} way.", "Walks holding one hand.", "Hands you things when asked.", "Let {him} help: putting socks in the basket."],
    ["Big feelings", "Frustration can boil over when {she} can't do what {she} wants.", "Gets up to stand without help.", "Uses a few words with meaning.", "Name the feeling: you're cross, that's hard."],
    ["Almost one", "So much growth this year.", "Walks along furniture quickly or takes steps.", "Understands many everyday words.", "Look back at photos from {her} first weeks."],
    ["Happy first birthday", "From 12 months, full cream cow's milk can be {her} main drink, in a cup. Most babies have roughly tripled their birth weight.", "Stands alone, and may be walking.", "Says 1 to 3 words and understands lots more.", "Keep reading every day. It's one of the best things for language."]
  ];
  var MONTHS = {
    13: ["Toddling", "{She} is busy practising walking, with lots of tumbles.", "Walks a few steps on {her} own.", "Says a few words and uses gestures.", "Soft shoes (or bare feet) for walking practice."],
    14: ["Words are coming", "Understanding races ahead of talking.", "Stoops to pick things up.", "Points to show you things.", "Talk about what you're doing as you do it."],
    15: ["Little walker", "Most toddlers are walking by now, and some are still getting there.", "Walks well and may try to run.", "Uses a few words.", "Name body parts at bath time."],
    16: ["Pointing and naming", "{She} loves knowing the names of things.", "Climbs onto furniture.", "Points to body parts when asked.", "Picture books with one thing per page."],
    17: ["Climbing everything", "Climbing is the new favourite.", "Climbs stairs on hands and knees.", "Follows two-step requests.", "Gate the stairs and anchor furniture to the wall."],
    18: ["Eighteen months", "Independence grows: me do it!", "Walks well and may run.", "Says several words, and understands many more.", "Give {him} small choices: the red cup or the blue cup?"],
    19: ["Me do it", "{She} wants to do things on {her} own, with mixed results.", "Kicks a ball.", "Copies words you say.", "Allow extra time for {him} to try."],
    20: ["Pretend play", "Pretend play takes off: feeding a teddy, talking on a phone.", "Scribbles with a crayon.", "Says lots of new words.", "Join in pretend play and follow {her} lead."],
    21: ["Word burst", "Many toddlers learn new words quickly around now.", "Walks up stairs holding on.", "Names familiar things.", "Sing songs with actions."],
    22: ["Feelings are big", "Tantrums are common. {She} doesn't yet have the words for big feelings.", "Runs more steadily.", "Says no a lot.", "Stay calm, keep {him} safe, and talk once {she} settles."],
    23: ["Two words together", "{She} may start joining words: more milk, daddy go.", "Throws a ball.", "Joins two words.", "Repeat and add a word: more milk, please."],
    24: ["Two years", "Many two year olds have around 50 words and are starting to join two together.", "Runs, kicks and climbs.", "Uses two word phrases.", "Daily reading and lots of chat."],
    25: ["Running and jumping", "Energy to burn.", "Jumps with both feet.", "Asks what's that?", "Outdoor play every day."],
    26: ["Little questions", "Curiosity grows.", "Walks up and down stairs.", "Asks lots of questions.", "Answer simply, and ask {him} back."],
    27: ["Toilet ready?", "Some toddlers show signs of toilet readiness from around 2, others later.", "Pulls pants down.", "Tells you when {her} nappy is wet.", "Watch for readiness signs; there's no rush."],
    28: ["Taking turns", "Learning to share and take turns.", "Kicks a ball forward.", "Uses 3 word sentences.", "Simple turn-taking games."],
    29: ["Little sentences", "Sentences get longer.", "Balances on one foot briefly.", "Says {her} name.", "Expand what {she} says into a full sentence."],
    30: ["Drawing lines", "Fine motor skills improve.", "Draws lines and circles.", "Talks in short sentences.", "Crayons, chalk and big paper."],
    31: ["Friends", "Plays alongside other kids, and starts to play with them.", "Pedals a trike.", "Talks with other children.", "Playdates and the playground."],
    32: ["Imagination", "Pretend play gets more detailed.", "Climbs well.", "Tells you about {her} day in simple words.", "Dress-up box."],
    33: ["Counting", "Starts to understand one and two.", "Threads big beads.", "Says a few numbers.", "Count stairs and steps together."],
    34: ["Getting dressed", "Wants to get dressed without help.", "Puts on simple clothes.", "Follows three-step requests.", "Lay out clothes in order."],
    35: ["Three is near", "Most of what {she} says can be understood by family.", "Runs and turns easily.", "Uses longer sentences.", "Talk about feelings and why."],
    36: ["Three years", "A whole little person, with lots to say.", "Climbs, runs, jumps and pedals.", "People outside the family understand much of what {she} says.", "Keep up the reading and the play."]
  };

  // ---------- firsts ----------
  // Milestones and keepsake firsts. from and to are the usual range in weeks of age (a guide only: plenty of babies
  // are earlier or later). The ones without a range are firsts that happen whenever they happen.
  var FIRSTS = [
    ['smile', 'First real smile', 5, 10], ['coo', 'First coos', 6, 12], ['hands', 'Found {her} hands', 8, 14],
    ['head', 'Holds {her} head up on {her} tummy', 8, 17], ['laugh', 'First laugh', 12, 20], ['grab', 'Grabs a toy', 12, 22],
    ['rolltb', 'Rolls tummy to back', 15, 26], ['rollbt', 'Rolls back to tummy', 18, 30], ['raspberry', 'Blows raspberries', 18, 30],
    ['name', 'Turns to {her} name', 22, 39], ['sit', 'Sits without help', 24, 39], ['food', 'First food', 22, 30],
    ['babble', 'Babbles ba-ba and da-da', 24, 39], ['tooth', 'First tooth', 22, 56], ['crawl', 'Crawls', 28, 48],
    ['pull', 'Pulls up to stand', 32, 48], ['pincer', 'Picks up tiny things with thumb and finger', 34, 48],
    ['clap', 'Claps', 34, 52], ['wave', 'Waves bye-bye', 36, 56], ['cruise', 'Walks along the furniture', 38, 56],
    ['point', 'Points to show you something', 39, 60], ['word', 'First word', 40, 64], ['stand', 'Stands alone', 40, 64],
    ['step', 'First steps', 42, 70], ['walk', 'Walks across the room', 48, 78], ['cup', 'Drinks from a cup', 36, 70],
    ['spoon', 'Uses a spoon', 56, 90], ['scribble', 'Scribbles with a crayon', 56, 90], ['kick', 'Kicks a ball', 70, 104],
    ['twowords', 'Puts two words together', 78, 120], ['run', 'Runs', 70, 110], ['jump', 'Jumps with both feet', 96, 140],
    ['bath', 'First bath'], ['outing', 'First outing'], ['visit', 'Meets the grandparents'], ['swim', 'First swim'],
    ['beach', 'First trip to the beach'], ['christmas', 'First Christmas'], ['night', 'First long sleep'],
    ['haircut', 'First haircut'], ['shoes', 'First shoes'], ['holiday', 'First holiday'], ['birthday', 'First birthday']
  ];

  // ---------- play ----------
  // Simple play for each age, a few picked fresh each day. [id, from week, to week, area, name, how].
  var PLAY = [
    // 0 to 8 weeks
    ['p1', 0, 8, 'Bonding', 'Skin-to-skin', 'Lie {him} on your bare chest with a blanket over you both. Calming for you both, and it counts as tummy time.'],
    ['p2', 0, 10, 'Movement', 'Tummy time on your chest', 'Lie back a little and rest {him} tummy down on you. Talk so {she} lifts {her} head to find your face.'],
    ['p3', 0, 10, 'Senses', 'Face to face', 'Hold {him} 20 to 30 cm from your face and slowly pull faces: open your mouth, poke out your tongue. Wait to see if {she} copies.'],
    ['p4', 0, 12, 'Senses', 'Black and white cards', 'Show bold black and white pictures at about 25 cm. Swap them when {she} looks away.'],
    ['p5', 0, 12, 'Talking', 'Running commentary', 'Talk {him} through what you\u2019re doing: now we\u2019re changing your nappy, here\u2019s your foot.'],
    ['p6', 0, 12, 'Senses', 'Sing a song', 'Any song you know. The tune and your voice are what {she} loves, not how well you sing.'],
    ['p7', 0, 10, 'Movement', 'Gentle bicycles', 'On {her} back, gently move {her} legs like riding a bike. Stop if {she} resists.'],
    ['p8', 0, 12, 'Senses', 'A walk outside', 'Fresh air and new sounds. Keep {him} in the shade.'],
    ['p9', 0, 12, 'Bonding', 'Baby massage', 'Warm hands, gentle strokes on {her} legs, tummy and back when {she} is calm and awake.'],
    ['p10', 2, 12, 'Senses', 'Follow the light', 'In a dim room, move a soft torch beam slowly along the wall for {him} to follow.'],
    ['p11', 3, 14, 'Movement', 'Tummy time on the floor', 'A few minutes on a mat, a few times a day. Get down at {her} level.'],
    ['p12', 4, 16, 'Talking', 'Coo back', 'When {she} makes a sound, copy it and pause. Wait for {her} reply.'],
    ['p13', 4, 16, 'Senses', 'Rattle trail', 'Shake a soft rattle on one side, then the other, so {she} turns {her} head to find it.'],
    ['p14', 5, 16, 'Movement', 'Side-lying play', 'Lay {him} on {her} side, propped with a rolled towel behind, with a toy in front. Stay right there.'],
    // 8 to 16 weeks
    ['p15', 8, 20, 'Hands', 'Hand discovery', 'Gently touch {her} palms with different textures: a soft brush, a silky cloth, a wooden spoon.'],
    ['p16', 8, 20, 'Senses', 'Mirror time', 'Hold a baby-safe mirror during tummy time so {she} can see a face.'],
    ['p17', 8, 20, 'Movement', 'Kick and splash', 'Let {him} kick in a warm bath while you hold {him} securely.'],
    ['p18', 8, 20, 'Hands', 'Batting toys', 'Hang soft toys within reach on a play gym so {she} can swipe at them.'],
    ['p19', 8, 20, 'Talking', 'Read together', 'A short board book. Point at the pictures and use your sing-song voice.'],
    ['p20', 8, 22, 'Thinking', 'Where did it go?', 'Move a toy slowly out of sight and bring it back. Watch {her} eyes follow.'],
    ['p21', 10, 22, 'Movement', 'Supported sitting', 'Sit {him} in your lap facing out, well supported, to look around the room.'],
    ['p22', 10, 24, 'Bonding', 'Tickle and pause', 'A gentle tickle, then a pause. Watch for {her} smile asking for more.'],
    ['p23', 12, 24, 'Movement', 'Rolling help', 'On {her} back, hold a toy to one side so {she} twists to reach it.'],
    ['p24', 12, 24, 'Senses', 'Crinkle and squeak', 'Toys that crinkle, squeak or rattle when {she} grabs them.'],
    ['p25', 12, 26, 'Talking', 'Name game', 'Say {her} name often, in a happy voice, and watch {him} respond.'],
    ['p26', 12, 26, 'Thinking', 'Cause and effect', 'A ribbon tied to a rattle {she} can pull, while you watch.'],
    ['p27', 12, 26, 'Movement', 'Feet fun', 'Let {him} grab {her} feet; put socks with bright patterns on them.'],
    // 16 to 26 weeks
    ['p28', 16, 30, 'Movement', 'Reach for it', 'During tummy time, put a toy just in front so {she} pushes up and reaches.'],
    ['p29', 16, 30, 'Hands', 'Pass it over', 'Offer a toy to one hand, then help {him} pass it to the other.'],
    ['p30', 16, 30, 'Talking', 'Raspberry chat', 'Blow raspberries and make silly sounds for {him} to copy.'],
    ['p31', 16, 30, 'Bonding', 'Peekaboo', 'Hide your face behind your hands or a cloth. Peekaboo!'],
    ['p32', 16, 30, 'Senses', 'Texture board', 'Let {him} touch safe textures: a towel, a bumpy ball, a cool spoon.'],
    ['p33', 18, 32, 'Movement', 'Airplane', 'Lie on your back and lift {him} up on your shins, holding {him} securely.'],
    ['p34', 18, 32, 'Thinking', 'Drop it', 'Give {him} soft toys to drop from a high chair and pick them up again (and again).'],
    ['p35', 18, 34, 'Talking', 'Animal sounds', 'Show a picture and make the animal\u2019s sound.'],
    ['p36', 20, 34, 'Movement', 'Rock and roll', 'On {her} tummy over your knees or a rolled towel, gently rock forward and back.'],
    ['p37', 20, 36, 'Hands', 'Spoon bang', 'Give {him} a wooden spoon and a plastic bowl to bang.'],
    ['p38', 22, 36, 'Movement', 'Sitting practice', 'Sit {him} in a ring of cushions with toys in front and to the sides.'],
    ['p39', 22, 36, 'Thinking', 'Where\u2019s the toy?', 'Hide a toy under a cloth with a corner showing and let {him} find it.'],
    ['p40', 22, 38, 'Senses', 'Bubbles', 'Blow bubbles for {him} to watch and reach for.'],
    // 26 to 39 weeks
    ['p41', 26, 40, 'Movement', 'Crawl to me', 'Sit a little way away with a favourite toy and cheer {him} on.'],
    ['p42', 26, 40, 'Hands', 'Fill and empty', 'A container and a few safe blocks to put in and tip out.'],
    ['p43', 26, 42, 'Talking', 'Action songs', 'Row, row, row your boat, or any song with actions to copy.'],
    ['p44', 26, 42, 'Thinking', 'In the box', 'Hide a toy in a box with the lid loose so {she} can find it.'],
    ['p45', 26, 44, 'Self-care', 'Messy food play', 'Let {him} squish and explore soft food at mealtimes. Mess is learning.'],
    ['p46', 28, 44, 'Hands', 'Pincer practice', 'Soft small pieces of food (like peas squashed flat) to pick up at meals.'],
    ['p47', 28, 44, 'Movement', 'Tunnel', 'Make a tunnel from a cardboard box for crawling through.'],
    ['p48', 30, 46, 'Talking', 'Point and name', 'Walk around the house and name things {she} looks at.'],
    ['p49', 30, 46, 'Bonding', 'Clap hands', 'Pat-a-cake, slowly, with {her} hands in yours.'],
    ['p50', 32, 48, 'Movement', 'Pull up', 'Put a toy on the couch so {she} pulls up to stand to reach it.'],
    ['p51', 32, 48, 'Senses', 'Water play', 'A shallow tray of water with cups to pour, always with you right there.'],
    ['p52', 34, 50, 'Thinking', 'Stack and topple', 'Build a tower of soft blocks for {him} to knock down.'],
    ['p53', 34, 50, 'Hands', 'Tear paper', 'Let {him} scrunch and tear paper (watch it doesn\u2019t go in {her} mouth).'],
    // 39 to 52 weeks
    ['p54', 38, 56, 'Movement', 'Cruise along', 'Line toys along the couch so {she} walks along to reach them.'],
    ['p55', 38, 56, 'Talking', 'Where\u2019s your nose?', 'Name body parts and touch them together.'],
    ['p56', 38, 58, 'Thinking', 'Posting', 'Cut a slot in a box lid and post cards or bottle lids (big ones) through it.'],
    ['p57', 39, 58, 'Bonding', 'Roll the ball', 'Sit legs apart facing each other and roll a ball back and forth.'],
    ['p58', 40, 60, 'Hands', 'Stacking cups', 'Nest and stack cups, or a shape sorter.'],
    ['p59', 40, 60, 'Movement', 'Push walker', 'A sturdy push toy for walking practice.'],
    ['p60', 40, 62, 'Talking', 'Book choices', 'Let {him} pick between two books.'],
    ['p61', 42, 62, 'Self-care', 'Cup practice', 'Small sips of water from an open cup at meals.'],
    ['p62', 44, 64, 'Thinking', 'Copy me', 'Do a simple action like patting your head and let {him} copy.'],
    ['p63', 44, 66, 'Movement', 'Stairs (with you)', 'Practise crawling up a couple of stairs with you right behind.'],
    ['p64', 46, 70, 'Self-care', 'Spoon try', 'Let {him} try a spoon with thick food. Mess is fine.'],
    ['p65', 46, 70, 'Talking', 'Phone call', 'Pretend to talk on a toy phone, then hand it over.'],
    // 1 year and up
    ['p66', 52, 78, 'Movement', 'Walk together', 'Hold both hands and walk, then one hand.'],
    ['p67', 52, 78, 'Hands', 'Big crayons', 'Chunky crayons and a big sheet of paper taped to the table.'],
    ['p68', 52, 80, 'Thinking', 'Shape sorter', 'Match simple shapes to holes. Help with the first few.'],
    ['p69', 52, 80, 'Talking', 'Picture book chat', 'Ask where\u2019s the dog? and let {him} point.'],
    ['p70', 52, 84, 'Self-care', 'Little helper', 'Let {him} put toys in a basket at pack-up time.'],
    ['p71', 54, 84, 'Movement', 'Dance party', 'Put music on and dance together.'],
    ['p72', 56, 90, 'Thinking', 'Puzzles', 'Simple chunky puzzles with 2 to 4 pieces.'],
    ['p73', 56, 92, 'Senses', 'Sandpit', 'Scoop and pour sand, with you close by.'],
    ['p74', 60, 96, 'Talking', 'Sing and stop', 'Sing a familiar song and stop before the last word for {him} to fill in.'],
    ['p75', 60, 100, 'Movement', 'Ball kick', 'Kick a big soft ball back and forth.'],
    ['p76', 64, 104, 'Thinking', 'Pretend tea party', 'Cups and a teddy: pour, stir and offer a pretend drink.'],
    ['p77', 64, 104, 'Self-care', 'Hand washing', 'Wash hands together with a song.'],
    ['p78', 70, 110, 'Hands', 'Playdough', 'Squish, roll and poke playdough together.'],
    ['p79', 70, 120, 'Movement', 'Obstacle course', 'Cushions to climb over and a box to crawl through.'],
    ['p80', 78, 130, 'Talking', 'What\u2019s that?', 'Name things on a walk and ask {him} to name them back.'],
    ['p81', 78, 140, 'Thinking', 'Sorting colours', 'Sort blocks or socks by colour together.'],
    ['p82', 80, 140, 'Self-care', 'Getting dressed', 'Let {him} pull on socks or a hat.'],
    ['p83', 84, 156, 'Movement', 'Jump!', 'Jump off a low step into your hands.'],
    ['p84', 90, 156, 'Talking', 'Tell me a story', 'Look at photos and talk about what happened.'],
    ['p85', 96, 156, 'Thinking', 'Counting steps', 'Count stairs or claps together.'],
    ['p86', 100, 156, 'Hands', 'Threading', 'Thread big beads or pasta onto a shoelace.'],
    ['p87', 104, 156, 'Self-care', 'Helping cook', 'Washing vegetables or stirring with you.']
  ];

  // ---------- short reads ----------
  // Lines starting with "- " are shown as a list. Sources are where to read more.
  var GUIDES = [
    { id: 'leaps', title: 'About leaps', short: 'What the fussy weeks are, and how much to read into them',
      body: [
        'Leaps are short patches when many babies get fussier, clingier and feed or sleep differently, often just before they show a new skill. The idea comes from the Wonder Weeks books, and apps like Sprouty build their calendar around it.',
        'The weeks are counted from the due date, not the birthday, because development follows how long a baby has been growing since conception. For a baby born early, the due date gives a better guess. You can switch it on the Leaps tab.',
        'Treat the dates as a rough guide. Research hasn\u2019t shown that every baby has fussy phases at exactly these weeks, and plenty of babies sail through some leaps without anyone noticing. A hard week might be a leap, or a growth spurt, teething, a cold or just a hard week.',
        'What helps is the same either way:',
        '- Closeness: holding, skin-to-skin, a carrier',
        '- Feeding when your baby asks',
        '- Calm, simple days',
        '- Rest for you, and help from others',
        'If your baby seems unwell, isn\u2019t feeding, has a fever, or the crying sounds different, it isn\u2019t a leap. Call healthdirect on 1800 022 222 or see your GP.'
      ],
      src: [['Raising Children Network: crying', 'https://raisingchildren.net.au/babies/behaviour/crying-colic/crying']] },
    { id: 'sleep', title: 'Sleep and awake times', short: 'How long your baby can stay awake, and spotting tired signs',
      body: [
        'Babies can only manage so long awake before they get overtired, and overtired babies find it harder to settle. The Today tab goes by your baby\u2019s own average awake time and nap length over the last 7 days (the same numbers as Stats). Until about a week is logged it uses the usual awake times for the age, below.',
        '- 0 to 4 weeks: about 35 to 60 minutes awake',
        '- 1 to 2 months: about 45 to 75 minutes',
        '- 2 to 3 months: about 1 to 1.5 hours',
        '- 3 to 4 months: about 1.25 to 2 hours',
        '- 4 to 6 months: about 1.75 to 2.5 hours',
        '- 6 to 9 months: about 2 to 3 hours',
        '- 9 to 12 months: about 2.5 to 4 hours',
        'Tired signs: yawning, staring into space, jerky movements, grizzling, rubbing eyes, turning away from faces. Start the wind-down at the first ones.',
        'A short, same-every-time routine helps: dim the lights, a feed, a cuddle, a song, into the bed drowsy. Young babies often need help to fall asleep, and that\u2019s fine.',
        'Sleep changes around 4 months are normal: sleep is maturing, not going backwards.'
      ],
      src: [['Raising Children Network: sleep', 'https://raisingchildren.net.au/babies/sleep'], ['Tresillian: sleep and settling', 'https://www.tresillian.org.au/']] },
    { id: 'milestones', title: 'How the milestones work', short: 'Where the list comes from, and how to read where {she} sits',
      body: [
        'The Milestones view in Stats is a checklist of things babies usually start doing in the first two years, in four areas: moving and hands, thinking and exploring, talking and understanding, and people and feelings. Each area is split into skills, like rolling and sitting or sounds and babble.',
        'Each milestone has a window: the age some babies start, when it is often seen, and the age most babies (about 3 in 4) are doing it. The list and the windows are written for this app from the CDC\u2019s milestone checklists, the Raising Children Network and the Sydney Children\u2019s Hospitals Network. There is no database of other babies behind it, so it is a rough guide, not a score or a test.',
        'Tick Yes when {she} does it most of the time, Starting when you have seen it once or twice, and Not yet when {she} doesn\u2019t yet. A check-in asks about the milestones around {her} age, one at a time, and asks again about Not yet ones after a couple of weeks. A first saved on the Leaps tab, like a first smile, counts as Yes on the day you saved it.',
        'For each area you see how many milestones {she} is doing, against the usual range for {her} age: the shaded bar runs from what most babies that age do to what the earliest starters do. Skills age is the age at which a typical baby is doing as many as {she} is.',
        'Corrected age counts from the due date, actual age from the birthday. For a baby born early, most health professionals go by corrected age until at least 2, because it lines {him} up with babies who have been growing as long. Switch between them at the top of Stats to see both.',
        'Being outside the range is common. Babies often race ahead in one area and take their time in another, and many skip a stage, like crawling. If several milestones that most babies have by now are still Not yet, or {she} loses a skill {she} had, mention it to your child and family health nurse or GP, or at the next Blue Book check. healthdirect: 1800 022 222.'
      ],
      src: [['CDC: developmental milestones', 'https://www.cdc.gov/ncbddd/actearly/milestones/'],
        ['Raising Children Network: baby development', 'https://raisingchildren.net.au/babies/development/understanding-development/baby-development'],
        ['Sydney Children\u2019s Hospitals Network: milestones for babies', 'https://www.schn.health.nsw.gov.au/kids-health-hub/growth-and-development/babies/milestones'],
        ['Raising Children Network: corrected age', 'https://raisingchildren.net.au/newborns/premature-babies-sick-babies/development/corrected-age']]
    },
    { id: 'compare', title: 'How the Stats comparisons work', short: 'Where the \u201cusual for her age\u201d ranges come from',
      body: [
        'The Stats tab sets what you have logged against the range that is usual for babies of the same age. There is no database of other babies behind it. The ranges come from published guidance and studies, so they are a rough guide, not a score.',
        'Corrected age counts from the due date, so a baby born early lines up with babies of the same developmental age. Actual age counts from the birthday. Tick whichever you want at the top of the Stats tab. The growth charts in Health use the same tick.',
        '- Total sleep, naps and awake times: the same ranges as the Sleep tab',
        '- Longest sleep: how long the longest unbroken sleep usually is, which lengthens over the first 6 months',
        '- Feeds a day: breast and bottle feeds together. Breastfed babies are usually at the high end',
        '- Bottle size: what a bottle usually holds at that age. Breast feeds aren\u2019t measured, so a baby who has both is expected to sit lower',
        '- Growth: the WHO child growth standards, the same as the charts in Health',
        'Averages leave out today, because it isn\u2019t over yet, and days with nothing logged, so a day you forgot to log doesn\u2019t pull the numbers down.',
        'Being outside a range is common and usually fine. If you are worried about sleep, feeding or growth, talk to your child and family health nurse or GP. healthdirect: 1800 022 222.'
      ],
      src: [['Raising Children Network: baby sleep', 'https://raisingchildren.net.au/babies/sleep/understanding-sleep/baby-sleep-2-12-months'],
        ['Sydney Children\u2019s Hospitals Network: sleep for babies', 'https://www.schn.health.nsw.gov.au/kids-health-hub/healthy-sleep-children/sleep-recommendations-age/sleep-recommendations-babies-0-12'],
        ['Iglowstein 2003: sleep duration reference values', 'https://pubmed.ncbi.nlm.nih.gov/12563055/'],
        ['Longest sleep stretch at 1 and 6 months', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8041110/'],
        ['CDC: how much and how often to breastfeed', 'https://www.cdc.gov/infant-toddler-nutrition/breastfeeding/how-much-and-how-often.html'],
        ['Canberra Health Services: what to expect from my baby', 'https://www.canberrahealthservices.act.gov.au/resources/html/breastfeeding-and-your-baby-what-to-expect-from-my-baby'],
        ['AAP HealthyChildren: formula amounts', 'https://www.healthychildren.org/English/ages-stages/baby/formula-feeding/pages/amount-and-schedule-of-formula-feedings.aspx'],
        ['WHO child growth standards', 'https://www.who.int/tools/child-growth-standards']] },
    { id: 'safe', title: 'Safe sleep', short: 'Red Nose\u2019s six ways to sleep your baby safely',
      body: [
        '- Sleep baby on the back from birth, not on the tummy or side',
        '- Keep the head and face uncovered',
        '- Keep baby smoke-free, before and after birth',
        '- A safe sleeping place, night and day: a firm, flat, well-fitting mattress, no pillows, bumpers, toys or loose bedding',
        '- Sleep baby in a safe cot or bassinet in your room for the first 6 to 12 months',
        '- Breastfeed if you can',
        'Use a safe baby sleeping bag (with fitted neck and arm holes and no hood) or tuck sheets in firmly at chest level. Stop wrapping with arms in once your baby shows signs of starting to roll.',
        'Dress for the room, not the weather. The nursery screen\u2019s bag and layers follow the ergoPouch room guide. Feel the back of the neck or the tummy: warm is right, hot or sweaty is too much.'
      ],
      src: [['Red Nose: safe sleep', 'https://rednose.org.au/section/safe-sleeping']] },
    { id: 'feeding', title: 'Is my baby getting enough?', short: 'Wet nappies, weight and feeding cues',
      body: [
        'Signs your baby is getting enough milk:',
        '- After the first week, around 6 or more heavy wet nappies a day, with pale wee',
        '- Steady weight gain (your child and family health nurse checks this)',
        '- Content after most feeds, with good energy when awake',
        'Feeding cues, from early to late:',
        '- Early: stirring, opening the mouth, turning the head to root',
        '- Middle: stretching, more movement, hand to mouth',
        '- Late: crying. Calm your baby first, then feed',
        'Most young babies feed 8 to 12 times in 24 hours, and cluster feeds in the evening are common. Bottle-fed babies show the same cues: follow them rather than finishing every bottle.',
        'The Australian Breastfeeding Association\u2019s helpline is free and open 24 hours: 1800 686 268.'
      ],
      src: [['Raising Children Network: breastfeeding', 'https://raisingchildren.net.au/babies/breastfeeding-bottle-feeding-solids'], ['Australian Breastfeeding Association', 'https://www.breastfeeding.asn.au/']] },
    { id: 'crying', title: 'Crying and settling', short: 'Why babies cry, and what to try',
      body: [
        'Crying often builds from about 2 weeks, peaks around 6 to 8 weeks, and eases by 3 to 4 months. Evening crying is common. It doesn\u2019t mean you\u2019re doing anything wrong.',
        'Check the basics: hungry, tired, nappy, wind, too hot or cold, wanting to be held. The Crying button on the Today tab checks these against what you\u2019ve logged.',
        'Things that often help:',
        '- Holding close, skin-to-skin, or a carrier',
        '- Rocking, swaying or a walk in the pram',
        '- Shushing or white noise (Sounds, on the nursery screen)',
        '- A dim, quiet room',
        '- A warm bath',
        'If you feel yourself getting angry or overwhelmed, put your baby down somewhere safe, like the cot, and walk away for a few minutes. Never shake a baby.',
        'Call your GP or healthdirect (1800 022 222) if the crying sounds different, your baby seems unwell, won\u2019t feed, or has a fever. For support with settling: Tresillian 1300 272 736 or Karitane 1300 227 464.'
      ],
      src: [['Raising Children Network: crying', 'https://raisingchildren.net.au/babies/behaviour/crying-colic/crying']] },
    { id: 'fever', title: 'Fever and feeling unwell', short: 'When a temperature needs a doctor',
      body: [
        'A fever is a temperature of 38\u00b0C or more.',
        'A baby under 3 months with a fever of 38\u00b0C or more needs to see a doctor straight away: go to the nearest emergency department, even if your baby seems otherwise well.',
        'For babies under 3 months, use a digital thermometer under the armpit.',
        'Call 000 for an ambulance if your baby:',
        '- Is hard to wake, floppy or unusually drowsy',
        '- Is having trouble breathing, or the lips look blue',
        '- Has a rash that doesn\u2019t fade when you press a glass on it',
        '- Has a seizure',
        'For babies over 3 months, see a doctor for a fever with other signs of being unwell, fewer wet nappies, vomiting, or if you\u2019re worried. Trust your instincts.',
        'healthdirect\u2019s nurses are there 24 hours on 1800 022 222.'
      ],
      src: [['healthdirect: fever in children', 'https://www.healthdirect.gov.au/fever-in-children'], ['Raising Children Network: fever', 'https://raisingchildren.net.au/babies/health-daily-care/health-concerns/fever']] },
    { id: 'tummy', title: 'Tummy time', short: 'Why it matters and how to fit it in',
      body: [
        'Tummy time builds the neck, shoulder and back strength your baby needs to roll, sit and crawl, and helps prevent a flat spot on the back of the head.',
        '- Start from birth, with your baby on your chest',
        '- A few minutes at a time, a few times a day, building up as your baby gets stronger',
        '- Always awake, and always with you there',
        '- Get down to eye level, or use a mirror or toy',
        'If your baby hates it, try a rolled towel under the chest, or tummy time across your lap.'
      ],
      src: [['Raising Children Network: tummy time', 'https://raisingchildren.net.au/babies/play-learning/physical-activity/tummy-time']] },
    { id: 'growth', title: 'Growth charts', short: 'What percentiles mean',
      body: [
        'The Health tab plots weight, length and head size on the World Health Organization growth standards, the same charts used in the NSW Blue Book for babies.',
        'A percentile compares your baby with healthy babies the same age. The 25th percentile means 25 out of 100 babies are smaller. Every percentile line is normal: what matters is that your baby follows roughly the same curve over time.',
        'For babies born early, growth is usually plotted by corrected age (from the due date) until about 2 years. The Health tab follows the same setting as leaps.',
        'Talk to your child and family health nurse or GP if your baby crosses two percentile lines, stops gaining, or you\u2019re worried.'
      ],
      src: [['WHO child growth standards', 'https://www.who.int/tools/child-growth-standards'], ['NSW Health: the Blue Book', 'https://www.health.nsw.gov.au/kidsfamilies/MCFhealth/Pages/blue-book.aspx']] },
    { id: 'vaccines', title: 'Vaccinations', short: 'The free schedule, and what to expect',
      body: [
        'The National Immunisation Program gives free vaccines at birth, 2, 4, 6, 12 and 18 months and 4 years, plus a flu vaccine every year from 6 months to under 5.',
        'Vaccines go by your baby\u2019s birthday, even if they were born early.',
        'Some timing is strict: the first rotavirus dose must be given by 14 weeks of age and the second by 24 weeks.',
        'After a needle, a sore leg, a mild fever or being unsettled for a day or two is common. Ask about paracetamol, which is recommended with the meningococcal B vaccine.',
        'Meningococcal B is free for Aboriginal and Torres Strait Islander children and recommended for all babies. Ask your GP about it.',
        'You can see your baby\u2019s record in the Medicare app or myGov (the Australian Immunisation Register).'
      ],
      src: [['National Immunisation Program schedule', 'https://www.health.gov.au/topics/immunisation/when-to-get-vaccinated/national-immunisation-program-schedule'], ['NSW Health: childhood vaccination', 'https://www.health.nsw.gov.au/immunisation/Pages/childhood-schedule.aspx']] },
    { id: 'solids', title: 'Starting solids', short: 'When and how, around 6 months',
      body: [
        'Start solids at around 6 months, when your baby shows they\u2019re ready, but not before 4 months.',
        'Signs of readiness: good head control, sitting with a little help, interest in your food, and opening the mouth when food comes near.',
        '- Start with iron-rich foods: iron-fortified cereal, meat, chicken, fish, tofu, legumes',
        '- Give common allergy foods, including peanut (as a smooth paste) and well-cooked egg, in the first year',
        '- Move from smooth to mashed to chopped textures as your baby learns',
        '- Gagging is normal while learning. Choking is silent, so always stay close',
        '- No honey before 12 months, and no cow\u2019s milk as a main drink before 12 months'
      ],
      src: [['ASCIA: introducing foods', 'https://www.allergy.org.au/patients/allergy-prevention'], ['Raising Children Network: solids', 'https://raisingchildren.net.au/babies/breastfeeding-bottle-feeding-solids/solids-drinks']] },
    { id: 'teeth', title: 'Teething', short: 'Signs and safe ways to soothe',
      body: [
        'First teeth usually appear between about 6 and 10 months, but anywhere from before 4 months to after 12 is normal.',
        'Signs can include dribbling, chewing, red cheeks and being grizzly. Teething doesn\u2019t cause a high fever: see a doctor about a fever.',
        '- Something firm and clean to chew, like a teething ring chilled in the fridge (not the freezer)',
        '- Gently rub the gum with a clean finger',
        '- Clean teeth twice a day with a soft baby toothbrush and water',
        'Avoid amber teething necklaces and bracelets: they\u2019re a choking and strangling risk. Ask a pharmacist before using teething gels.'
      ],
      src: [['Raising Children Network: teething', 'https://raisingchildren.net.au/babies/health-daily-care/dental-care/teething']] },
    { id: 'you', title: 'Looking after you', short: 'You matter too',
      body: [
        'The first months are hard work for everyone. Sleep when you can, eat something good, get outside, and say yes when people offer help.',
        'The baby blues are common in the first week or two. If low mood, worry, or not feeling like yourself lasts more than two weeks, talk to your GP. It\u2019s common, it affects dads and partners too, and it gets better with support.',
        '- PANDA (perinatal anxiety and depression): 1300 726 306, Monday to Saturday',
        '- MensLine Australia: 1300 789 978, 24 hours',
        '- Tresillian parent help line: 1300 272 736, 7 am to 11 pm',
        '- Karitane: 1300 227 464',
        '- healthdirect: 1800 022 222, 24 hours',
        'If you ever feel you might harm yourself or your baby, call 000 or Lifeline on 13 11 14 straight away.'
      ],
      src: [['PANDA', 'https://panda.org.au/'], ['Raising Children Network: helplines', 'https://raisingchildren.net.au/grown-ups/services-support/about-services-support/helplines']] }
  ];

  // Phone numbers shown on the Health tab.
  var HELP = [
    ['Emergency', '000'], ['healthdirect nurse, 24 hours', '1800 022 222'], ['Tresillian, 7 am to 11 pm', '1300 272 736'],
    ['Karitane', '1300 227 464'], ['Breastfeeding helpline, 24 hours', '1800 686 268'], ['PANDA, Mon to Sat', '1300 726 306'],
    ['MensLine, 24 hours', '1300 789 978']
  ];

  // ---------- a little encouragement ----------
  var CHEER = [
    'You don\u2019t have to get it all right. Loved and fed is plenty.',
    'Hard days are still good days to be {her} parent.',
    'Rest counts as getting something done.',
    '{She} knows your smell, your voice and your heartbeat. You\u2019re home to {him}.',
    'Asking for help is part of the job.',
    'Every feed, every nappy, every cuddle adds up.',
    'There\u2019s no such thing as too many cuddles at this age.',
    'You\u2019re learning {him} as fast as {she}\u2019s learning you.',
    'It\u2019s okay to put {him} down safely and take a breath.',
    'Messy house, happy baby. Fair trade.',
    'You\u2019re doing better than you think.',
    'One hard night doesn\u2019t undo all the good ones.',
    'Eat something. Drink some water. You count too.',
    'The crying peak passes. It really does.',
    'Comparing is natural. Every baby has their own timetable.',
    'Today you kept a tiny person safe and loved. That\u2019s huge.',
    '{She} doesn\u2019t need a perfect parent, just a present one.',
    'Short tempers at 3 am are human. Start again in the morning.',
    'A walk in the fresh air helps you both.',
    'Notice one small good thing today.',
    'Tag-team the hard bits. You\u2019re in this together.',
    'Your instincts are worth listening to.',
    'Nobody knows {him} like you do.',
    'It\u2019s fine if today was just about getting through.',
    'Sing badly and often. {She} thinks you\u2019re a star.',
    'Small steps forward still count as forward.',
    'Say yes when someone offers to hold the baby.',
    'You\u2019re allowed to miss sleep and love this at the same time.',
    'Slow days are good for growing brains.',
    'You\u2019re building {her} whole idea of safety, one response at a time.'
  ];

  // ---------- vaccinations ----------
  // The free childhood schedule (National Immunisation Program, current from October 2026), by the birthday.
  // at: days after birth when it is first due; from: days after birth it can be given from.
  var VAX = [
    { k: 'birth', t: 'At birth', name: 'Birth vaccine', at: 0, items: ['Hepatitis B'], note: 'Usually given in hospital. In NSW some newborns also get an RSV immunisation (nirsevimab) in hospital, or from the GP up to 6 months.' },
    { k: '2m', t: '2 months', name: '2 month vaccines', months: 2, from: 42, items: ['Diphtheria, tetanus, whooping cough, hepatitis B, polio and Hib (one needle)', 'Pneumococcal', 'Rotavirus (drops by mouth)'], note: 'Can be given from 6 weeks. The first rotavirus dose must be given by 14 weeks of age. Meningococcal B is recommended for all babies (free for Aboriginal and Torres Strait Islander children), so ask your GP.' },
    { k: '4m', t: '4 months', name: '4 month vaccines', months: 4, items: ['Diphtheria, tetanus, whooping cough, hepatitis B, polio and Hib (one needle)', 'Pneumococcal', 'Rotavirus (drops by mouth)'], note: 'The second rotavirus dose must be given by 24 weeks of age.' },
    { k: '6m', t: '6 months', name: '6 month vaccine', months: 6, items: ['Diphtheria, tetanus, whooping cough, hepatitis B, polio and Hib (one needle)'], note: 'Some babies with medical conditions also get a pneumococcal dose.' },
    { k: 'flu', t: 'Flu vaccine', name: 'Flu vaccine', months: 6, items: ['Influenza: 2 doses at least 4 weeks apart the first year, then 1 each year'], note: 'Free every year from 6 months to under 5 years, best before winter.', yearly: true },
    { k: '12m', t: '12 months', name: '12 month vaccines', months: 12, items: ['Meningococcal ACWY', 'Measles, mumps and rubella', 'Pneumococcal'] },
    { k: '18m', t: '18 months', name: '18 month vaccines', months: 18, items: ['Diphtheria, tetanus and whooping cough', 'Measles, mumps, rubella and chickenpox', 'Hib'] },
    { k: '4y', t: '4 years', name: '4 year vaccine', months: 48, items: ['Diphtheria, tetanus, whooping cough and polio'] }
  ];

  // ---------- milestones (the Milestones view in Stats) ----------
  // Written for this app in our own words from public guidance: the CDC's "Learn the Signs. Act Early." checklists
  // (2022), the Raising Children Network and the Sydney Children's Hospitals Network. Four areas, each split into skills. Each milestone is
  // [id, skill, what to look for, from, often, most by, first]: weeks of age when some babies start, when it is
  // often seen, and when most babies (about 3 in 4, the CDC's line) are doing it. first links it to a first in FIRSTS,
  // so a first saved there counts. These are ranges, not a test: babies vary a lot, and a baby born early usually
  // lines up with corrected age until about 2.
  var MS_AREAS = [
    { k: 'move', name: 'Moving', long: 'Moving and hands', skills: [
      ['head', 'Head and body', 'Tummy time on your chest or the floor, a little and often, so {she} can lift and turn {her} head.'],
      ['roll', 'Rolling and sitting', 'Floor time on {her} back and tummy with a toy just out of reach to one side.'],
      ['crawl', 'Crawling and standing', 'Lots of floor time, and a steady couch or low table to pull up on.'],
      ['walk', 'Walking and running', 'Bare feet on the floor, a push toy, and room to wander outside.'],
      ['hands', 'Hands and fingers', 'Rattles and soft toys to hold, then blocks, cups and finger food to pick up.']] },
    { k: 'think', name: 'Thinking', long: 'Thinking and exploring', skills: [
      ['look', 'Looking and noticing', 'Face to face time, bold pictures and slow moving toys for {her} eyes to follow.'],
      ['explore', 'Exploring', 'Safe things of different shapes and textures to hold, mouth and drop.'],
      ['solve', 'Working things out', 'Peekaboo, hiding a toy under a cloth, stacking cups and toys with buttons.'],
      ['pretend', 'Play and pretend', 'Join in with everyday things: a spoon, a cup, a teddy who needs a feed.']] },
    { k: 'talk', name: 'Talking', long: 'Talking and understanding', skills: [
      ['sounds', 'Sounds and babble', 'Chat back when {she} makes a sound and leave a gap for {her} turn.'],
      ['understand', 'Understanding', 'Name things as you use them, and read the same short books again and again.'],
      ['gesture', 'Gestures', 'Wave, clap and point as you talk, and give {her} time to copy.'],
      ['words', 'Words', 'Say back the words {she} tries, the right way, and add one more word.']] },
    { k: 'social', name: 'People', long: 'People and feelings', skills: [
      ['faces', 'Smiles and faces', 'Lots of time close to your face: smile, pull faces and wait for {her} reply.'],
      ['comfort', 'Calming and comfort', 'Respond when {she} cries and hold {him} close. You can\u2019t spoil a baby.'],
      ['together', 'Playing together', 'Simple games like peekaboo, pat-a-cake and passing a toy back and forth.'],
      ['feelings', 'Feelings and independence', 'Name feelings out loud, and let {her} explore while you stay close.']] }
  ];
  var MILESTONES = [
    // moving: head and body
    ['m-lift', 'head', 'Lifts {her} head for a moment when lying on {her} tummy', 0, 2, 6],
    ['m-limbs', 'head', 'Moves both arms and both legs', 0, 2, 9],
    ['m-headup', 'head', 'Holds {her} head up while on {her} tummy', 4, 8, 13, 'head'],
    ['m-steady', 'head', 'Holds {her} head steady without support when you hold {him}', 8, 13, 17],
    ['m-elbows', 'head', 'Pushes up onto {her} forearms during tummy time', 8, 13, 17],
    ['m-straight', 'head', 'Pushes up on straight arms when on {her} tummy', 17, 22, 26],
    ['m-lean', 'head', 'Leans on {her} hands to hold {him}self up when sitting', 17, 22, 26],
    // rolling and sitting
    ['m-legs', 'roll', 'Takes some weight on {her} legs when held standing', 13, 20, 26],
    ['m-rolltb', 'roll', 'Rolls from tummy to back', 13, 18, 26, 'rolltb'],
    ['m-rollbt', 'roll', 'Rolls from back to tummy', 17, 24, 30, 'rollbt'],
    ['m-sit', 'roll', 'Sits without support', 22, 28, 39, 'sit'],
    ['m-getsit', 'roll', 'Gets into a sitting position by {her}self', 30, 36, 39],
    // crawling and standing
    ['m-crawl', 'crawl', 'Crawls, scoots or shuffles to get around (some babies skip this)', 26, 34, 48, 'crawl'],
    ['m-pull', 'crawl', 'Pulls up to stand', 30, 38, 52, 'pull'],
    ['m-cruise', 'crawl', 'Walks holding on to furniture', 34, 44, 52, 'cruise'],
    ['m-stand', 'crawl', 'Stands alone for a few seconds', 40, 48, 60, 'stand'],
    // walking and running
    ['m-steps', 'walk', 'Takes a few steps on {her} own', 40, 52, 65, 'step'],
    ['m-walk', 'walk', 'Walks without holding on to anything', 48, 56, 78, 'walk'],
    ['m-climb', 'walk', 'Climbs on and off a couch or chair without help', 60, 70, 78],
    ['m-run', 'walk', 'Runs', 70, 80, 104, 'run'],
    ['m-kick', 'walk', 'Kicks a ball', 70, 84, 104, 'kick'],
    ['m-stairs', 'walk', 'Walks up a few stairs, with or without help', 70, 84, 104],
    // hands and fingers
    ['m-open', 'hands', 'Opens {her} hands for a moment instead of keeping them in fists', 4, 8, 13],
    ['m-mouth', 'hands', 'Brings {her} hands to {her} mouth', 4, 9, 17, 'hands'],
    ['m-hold', 'hands', 'Holds a toy when you put it in {her} hand', 8, 13, 17],
    ['m-swing', 'hands', 'Swings an arm at a toy', 8, 13, 17],
    ['m-grab', 'hands', 'Reaches out and grabs a toy', 13, 18, 26, 'grab'],
    ['m-pass', 'hands', 'Moves a toy from one hand to the other', 20, 26, 39],
    ['m-rake', 'hands', 'Rakes food towards {her}self with {her} fingers', 26, 32, 39],
    ['m-bang', 'hands', 'Bangs two things together', 30, 36, 39],
    ['m-pincer', 'hands', 'Picks up small things between thumb and finger', 34, 42, 52, 'pincer'],
    ['m-finger', 'hands', 'Feeds {her}self finger food', 30, 40, 52],
    ['m-cup', 'hands', 'Drinks from an open cup, with some spills', 48, 60, 78, 'cup'],
    ['m-scribble', 'hands', 'Scribbles with a crayon', 52, 62, 78, 'scribble'],
    ['m-spoon', 'hands', 'Tries to feed {her}self with a spoon', 56, 68, 78, 'spoon'],
    ['m-spoon2', 'hands', 'Eats with a spoon', 70, 84, 104],
    // thinking: looking and noticing
    ['t-face', 'look', 'Looks at your face', 0, 3, 9],
    ['t-watch', 'look', 'Watches you as you move around', 3, 6, 9],
    ['t-toy', 'look', 'Looks at a toy for a few seconds', 4, 7, 9],
    ['t-follow', 'look', 'Follows a moving toy or face with {her} eyes from side to side', 6, 10, 17],
    ['t-hands', 'look', 'Looks at {her} own hands with interest', 9, 13, 17],
    // exploring
    ['t-bottle', 'explore', 'Opens {her} mouth when hungry and {she} sees the breast or bottle', 9, 13, 17],
    ['t-mouth', 'explore', 'Puts things in {her} mouth to explore them', 13, 20, 26],
    ['t-want', 'explore', 'Reaches for a toy {she} wants', 17, 22, 26],
    ['t-nomore', 'explore', 'Closes {her} lips to show {she} doesn\u2019t want more food', 20, 24, 30],
    ['t-drop', 'explore', 'Looks for something when it drops out of sight', 26, 34, 39],
    ['t-container', 'explore', 'Puts a thing in a container, like a block in a cup', 40, 48, 65],
    ['t-copy', 'explore', 'Copies you doing jobs, like wiping or sweeping', 52, 62, 78],
    // working things out
    ['t-hide', 'solve', 'Finds a toy you hide under a cloth while {she} watches', 34, 42, 52],
    ['t-use', 'solve', 'Uses things the right way, like a phone to the ear or a cup to drink', 44, 54, 65],
    ['t-stack', 'solve', 'Stacks two small things, like blocks', 50, 58, 65],
    ['t-twohands', 'solve', 'Holds something in one hand while using the other, like a lid and a jar', 70, 84, 104],
    ['t-buttons', 'solve', 'Tries switches, knobs or buttons on a toy', 70, 84, 104],
    // play and pretend
    ['t-push', 'pretend', 'Plays with toys in a simple way, like pushing a toy car', 60, 70, 78],
    ['t-two', 'pretend', 'Plays with more than one toy at once, like food on a toy plate', 70, 84, 104],
    ['t-pretend', 'pretend', 'Pretends, like feeding a teddy or talking on a toy phone', 70, 84, 104],
    // talking: sounds and babble
    ['l-sounds', 'sounds', 'Makes sounds other than crying', 2, 6, 9],
    ['l-coo', 'sounds', 'Coos, with soft sounds like ooh and aah', 4, 8, 17, 'coo'],
    ['l-back', 'sounds', 'Makes sounds back when you talk to {him}', 9, 14, 17],
    ['l-laugh', 'sounds', 'Laughs out loud', 10, 15, 22, 'laugh'],
    ['l-turns', 'sounds', 'Takes turns making sounds with you', 17, 22, 26],
    ['l-raspberry', 'sounds', 'Blows raspberries', 17, 22, 26, 'raspberry'],
    ['l-squeal', 'sounds', 'Squeals', 17, 22, 26],
    ['l-babble', 'sounds', 'Babbles strings like mamama and bababa', 26, 32, 39, 'babble'],
    // understanding
    ['l-voice', 'understand', 'Turns {her} head towards your voice', 6, 11, 17],
    ['l-name', 'understand', 'Turns when you say {her} name', 22, 30, 39, 'name'],
    ['l-no', 'understand', 'Stops for a moment when you say no', 30, 38, 52],
    ['l-looks', 'understand', 'Looks at a familiar thing when you name it', 48, 58, 65],
    ['l-gesture', 'understand', 'Follows a simple direction when you say it and show {him}, like give me the toy', 50, 60, 65],
    ['l-direct', 'understand', 'Follows a one-step direction without you pointing, like give it to me', 60, 72, 78],
    ['l-book', 'understand', 'Points to pictures in a book when you ask, like where\u2019s the dog', 70, 84, 104],
    ['l-body', 'understand', 'Points to at least two body parts when you ask', 70, 84, 104],
    // gestures
    ['l-arms', 'gesture', 'Lifts {her} arms up to be picked up', 30, 36, 39],
    ['l-clap', 'gesture', 'Claps', 34, 42, 52, 'clap'],
    ['l-wave', 'gesture', 'Waves bye-bye', 34, 44, 52, 'wave'],
    ['l-ask', 'gesture', 'Points to ask for something or to get help', 44, 54, 65, 'point'],
    ['l-show', 'gesture', 'Points to show you something interesting', 52, 62, 78],
    ['l-more', 'gesture', 'Uses more gestures than waving and pointing, like blowing a kiss or nodding yes', 70, 84, 104],
    // words
    ['l-mama', 'words', 'Calls a parent mama, dada or another special name', 40, 48, 52],
    ['l-word', 'words', 'Says a word besides mama and dada', 44, 54, 65, 'word'],
    ['l-three', 'words', 'Tries to say three or more words besides mama and dada', 56, 68, 78],
    ['l-twowords', 'words', 'Puts two words together, like more milk', 70, 86, 104, 'twowords'],
    // people: smiles and faces
    ['s-happy', 'faces', 'Seems happy to see you when you come close', 3, 7, 9],
    ['s-smile', 'faces', 'Smiles when you talk to {him} or smile at {him}', 4, 7, 9, 'smile'],
    ['s-ownsmile', 'faces', 'Smiles on {her} own to get your attention', 9, 13, 17],
    ['s-chuckle', 'faces', 'Chuckles when you try to make {him} laugh', 10, 14, 17],
    ['s-attention', 'faces', 'Looks at you, moves or makes sounds to get or keep your attention', 9, 13, 17],
    ['s-mirror', 'faces', 'Likes looking at {her}self in a mirror', 17, 22, 26],
    // calming and comfort
    ['s-calm', 'comfort', 'Calms down when you talk to {him} or pick {him} up', 0, 4, 9],
    ['s-know', 'comfort', 'Knows familiar people', 17, 22, 26],
    ['s-strangers', 'comfort', 'Is shy, clingy or unsure around people {she} doesn\u2019t know', 26, 34, 39],
    ['s-leave', 'comfort', 'Notices when you leave: looks for you, reaches or cries', 30, 36, 39],
    ['s-hug', 'comfort', 'Hugs a soft toy or other comfort toy', 50, 58, 65],
    // playing together
    ['s-peekaboo', 'together', 'Smiles or laughs when you play peekaboo', 30, 36, 39],
    ['s-patacake', 'together', 'Plays games with you, like pat-a-cake', 40, 48, 52],
    ['s-shows', 'together', 'Shows you a thing {she} likes', 52, 58, 65],
    ['s-kids', 'together', 'Copies other children while playing', 52, 58, 65],
    ['s-brings', 'together', 'Brings you a book or toy to share', 60, 70, 78],
    // feelings and independence
    ['s-faces', 'feelings', 'Shows different feelings on {her} face: happy, sad, cross, surprised', 26, 34, 39],
    ['s-affection', 'feelings', 'Shows love with hugs, cuddles or kisses', 52, 60, 65],
    ['s-claps', 'feelings', 'Claps when excited', 48, 58, 65],
    ['s-checks', 'feelings', 'Moves away from you but looks back to check you\u2019re close', 60, 70, 78],
    ['s-hurt', 'feelings', 'Notices when someone is hurt or upset, and stops or looks sad', 70, 84, 104],
    ['s-react', 'feelings', 'Looks at your face to see how to react to something new', 70, 84, 104]
  ];

  // ---------- WHO child growth standards ----------
  // L, M and S for weight (kg), length (cm, height from 25 months) and head circumference (cm), by week for 0 to 13
  // weeks and by month for 0 to 36 months, for girls and boys.
  var WHO = {"w":{"girl":{"wk":[[0.3809,3.2322,0.14171],[0.2671,3.3388,0.146],[0.2304,3.5693,0.14339],[0.2024,3.8352,0.1406],[0.1789,4.0987,0.13805],[0.1582,4.3476,0.13583],[0.1395,4.5793,0.13392],[0.1224,4.795,0.13228],[0.1065,4.9959,0.13087],[0.0918,5.1842,0.12966],[0.0779,5.3618,0.12861],[0.0648,5.5295,0.1277],[0.0525,5.6883,0.12691],[0.0407,5.8393,0.12622]],"mo":[[0.3809,3.2322,0.14171],[0.1714,4.1873,0.13724],[0.0962,5.1282,0.13],[0.0402,5.8458,0.12619],[-0.005,6.4237,0.12402],[-0.043,6.8985,0.12274],[-0.0756,7.297,0.12204],[-0.1039,7.6422,0.12178],[-0.1288,7.9487,0.12181],[-0.1507,8.2254,0.12199],[-0.17,8.48,0.12223],[-0.1872,8.7192,0.12247],[-0.2024,8.9481,0.12268],[-0.2158,9.1699,0.12283],[-0.2278,9.387,0.12294],[-0.2384,9.6008,0.12299],[-0.2478,9.8124,0.12303],[-0.2562,10.0226,0.12306],[-0.2637,10.2315,0.12309],[-0.2703,10.4393,0.12315],[-0.2762,10.6464,0.12323],[-0.2815,10.8534,0.12335],[-0.2862,11.0608,0.1235],[-0.2903,11.2688,0.12369],[-0.2941,11.4775,0.1239],[-0.2975,11.6864,0.12414],[-0.3005,11.8947,0.12441],[-0.3032,12.1015,0.12472],[-0.3057,12.3059,0.12506],[-0.308,12.5073,0.12545],[-0.3101,12.7055,0.12587],[-0.312,12.9006,0.12633],[-0.3138,13.093,0.12683],[-0.3155,13.2837,0.12737],[-0.3171,13.4731,0.12794],[-0.3186,13.6618,0.12855],[-0.3201,13.8503,0.12919]]},"boy":{"wk":[[0.3487,3.3464,0.14602],[0.2776,3.4879,0.14483],[0.2581,3.7529,0.14142],[0.2442,4.0603,0.13807],[0.2331,4.3671,0.13497],[0.2237,4.659,0.13215],[0.2155,4.9303,0.1296],[0.2081,5.1817,0.12729],[0.2014,5.4149,0.1252],[0.1952,5.6319,0.1233],[0.1894,5.8346,0.12157],[0.184,6.0242,0.12001],[0.1789,6.2019,0.1186],[0.174,6.369,0.11732]],"mo":[[0.3487,3.3464,0.14602],[0.2297,4.4709,0.13395],[0.197,5.5675,0.12385],[0.1738,6.3762,0.11727],[0.1553,7.0023,0.11316],[0.1395,7.5105,0.1108],[0.1257,7.934,0.10958],[0.1134,8.297,0.10902],[0.1021,8.6151,0.10882],[0.0917,8.9014,0.10881],[0.082,9.1649,0.10891],[0.073,9.4122,0.10906],[0.0644,9.6479,0.10925],[0.0563,9.8749,0.10949],[0.0487,10.0953,0.10976],[0.0413,10.3108,0.11007],[0.0343,10.5228,0.11041],[0.0275,10.7319,0.11079],[0.0211,10.9385,0.11119],[0.0148,11.143,0.11164],[0.0087,11.3462,0.11211],[0.0029,11.5486,0.11261],[-0.0028,11.7504,0.11314],[-0.0083,11.9514,0.11369],[-0.0137,12.1515,0.11426],[-0.0189,12.3502,0.11485],[-0.024,12.5466,0.11544],[-0.0289,12.7401,0.11604],[-0.0337,12.9303,0.11664],[-0.0385,13.1169,0.11723],[-0.0431,13.3,0.11781],[-0.0476,13.4798,0.11839],[-0.052,13.6567,0.11896],[-0.0564,13.8309,0.11953],[-0.0606,14.0031,0.12008],[-0.0648,14.1736,0.12062],[-0.0689,14.3429,0.12116]]}},"l":{"girl":{"wk":[[1.0,49.1477,0.0379],[1.0,50.3298,0.03742],[1.0,51.512,0.03694],[1.0,52.4695,0.03669],[1.0,53.3809,0.03647],[1.0,54.2454,0.03627],[1.0,55.0642,0.03609],[1.0,55.8406,0.03593],[1.0,56.5767,0.03578],[1.0,57.2761,0.03564],[1.0,57.9436,0.03552],[1.0,58.5816,0.0354],[1.0,59.1922,0.0353],[1.0,59.7773,0.0352]],"mo":[[1.0,49.1477,0.0379],[1.0,53.6872,0.0364],[1.0,57.0673,0.03568],[1.0,59.8029,0.0352],[1.0,62.0899,0.03486],[1.0,64.0301,0.03463],[1.0,65.7311,0.03448],[1.0,67.2873,0.03441],[1.0,68.7498,0.0344],[1.0,70.1435,0.03444],[1.0,71.4818,0.03452],[1.0,72.771,0.03464],[1.0,74.015,0.03479],[1.0,75.2176,0.03496],[1.0,76.3817,0.03514],[1.0,77.5099,0.03534],[1.0,78.6055,0.03555],[1.0,79.671,0.03576],[1.0,80.7079,0.03598],[1.0,81.7182,0.0362],[1.0,82.7036,0.03643],[1.0,83.6654,0.03666],[1.0,84.604,0.03688],[1.0,85.5202,0.03711],[1.0,86.4153,0.03734],[1.0,86.5904,0.03786],[1.0,87.4462,0.03808],[1.0,88.283,0.0383],[1.0,89.1004,0.03851],[1.0,89.8991,0.03872],[1.0,90.6797,0.03893],[1.0,91.443,0.03913],[1.0,92.1906,0.03933],[1.0,92.9239,0.03952],[1.0,93.6444,0.03971],[1.0,94.3533,0.03989],[1.0,95.0515,0.04006]]},"boy":{"wk":[[1.0,49.8842,0.03795],[1.0,51.1152,0.03723],[1.0,52.3461,0.03652],[1.0,53.3905,0.03609],[1.0,54.3881,0.0357],[1.0,55.3374,0.03534],[1.0,56.2357,0.03501],[1.0,57.0851,0.0347],[1.0,57.8889,0.03442],[1.0,58.6536,0.03416],[1.0,59.3872,0.03392],[1.0,60.0894,0.03369],[1.0,60.7605,0.03348],[1.0,61.4013,0.03329]],"mo":[[1.0,49.8842,0.03795],[1.0,54.7244,0.03557],[1.0,58.4249,0.03424],[1.0,61.4292,0.03328],[1.0,63.886,0.03257],[1.0,65.9026,0.03204],[1.0,67.6236,0.03165],[1.0,69.1645,0.03139],[1.0,70.5994,0.03124],[1.0,71.9687,0.03117],[1.0,73.2812,0.03118],[1.0,74.5388,0.03125],[1.0,75.7488,0.03137],[1.0,76.9186,0.03154],[1.0,78.0497,0.03174],[1.0,79.1458,0.03197],[1.0,80.2113,0.03222],[1.0,81.2487,0.0325],[1.0,82.2587,0.03279],[1.0,83.2418,0.0331],[1.0,84.1996,0.03342],[1.0,85.1348,0.03376],[1.0,86.0477,0.0341],[1.0,86.941,0.03445],[1.0,87.8161,0.03479],[1.0,87.972,0.03542],[1.0,88.8065,0.03576],[1.0,89.6197,0.0361],[1.0,90.412,0.03642],[1.0,91.1828,0.03674],[1.0,91.9327,0.03704],[1.0,92.6631,0.03733],[1.0,93.3753,0.03761],[1.0,94.0711,0.03787],[1.0,94.7532,0.03812],[1.0,95.4236,0.03836],[1.0,96.0835,0.03858]]}},"h":{"girl":{"wk":[[1.0,33.8787,0.03496],[1.0,34.5529,0.03374],[1.0,35.2272,0.03251],[1.0,35.843,0.03231],[1.0,36.3761,0.03215],[1.0,36.8472,0.03202],[1.0,37.2711,0.03191],[1.0,37.6584,0.03182],[1.0,38.0167,0.03173],[1.0,38.3516,0.03166],[1.0,38.6673,0.03158],[1.0,38.9661,0.03152],[1.0,39.2501,0.03146],[1.0,39.521,0.0314]],"mo":[[1.0,33.8787,0.03496],[1.0,36.5463,0.0321],[1.0,38.2521,0.03168],[1.0,39.5328,0.0314],[1.0,40.5817,0.03119],[1.0,41.459,0.03102],[1.0,42.1995,0.03087],[1.0,42.829,0.03075],[1.0,43.3671,0.03063],[1.0,43.83,0.03053],[1.0,44.2319,0.03044],[1.0,44.5844,0.03035],[1.0,44.8965,0.03027],[1.0,45.1752,0.03019],[1.0,45.4265,0.03012],[1.0,45.6551,0.03006],[1.0,45.865,0.02999],[1.0,46.0598,0.02993],[1.0,46.2424,0.02987],[1.0,46.4152,0.02982],[1.0,46.5801,0.02977],[1.0,46.7384,0.02972],[1.0,46.8913,0.02967],[1.0,47.0391,0.02962],[1.0,47.1822,0.02957],[1.0,47.3204,0.02953],[1.0,47.4536,0.02949],[1.0,47.5817,0.02945],[1.0,47.7045,0.02941],[1.0,47.8219,0.02937],[1.0,47.934,0.02933],[1.0,48.041,0.02929],[1.0,48.1432,0.02926],[1.0,48.2408,0.02922],[1.0,48.3343,0.02919],[1.0,48.4239,0.02915],[1.0,48.5099,0.02912]]},"boy":{"wk":[[1.0,34.4618,0.03686],[1.0,35.1634,0.03472],[1.0,35.8649,0.03258],[1.0,36.5216,0.03197],[1.0,37.0926,0.03148],[1.0,37.601,0.03107],[1.0,38.0609,0.03072],[1.0,38.4824,0.03041],[1.0,38.8724,0.03014],[1.0,39.2368,0.0299],[1.0,39.5797,0.02969],[1.0,39.9033,0.0295],[1.0,40.2096,0.02933],[1.0,40.5008,0.02918]],"mo":[[1.0,34.4618,0.03686],[1.0,37.2759,0.03133],[1.0,39.1285,0.02997],[1.0,40.5135,0.02918],[1.0,41.6317,0.02868],[1.0,42.5576,0.02837],[1.0,43.3306,0.02817],[1.0,43.9803,0.02804],[1.0,44.53,0.02796],[1.0,44.9998,0.02792],[1.0,45.4051,0.0279],[1.0,45.7573,0.02789],[1.0,46.0661,0.02789],[1.0,46.3395,0.02789],[1.0,46.5844,0.02791],[1.0,46.806,0.02792],[1.0,47.0088,0.02795],[1.0,47.1962,0.02797],[1.0,47.3711,0.028],[1.0,47.5357,0.02803],[1.0,47.6919,0.02806],[1.0,47.8408,0.0281],[1.0,47.9833,0.02813],[1.0,48.1201,0.02817],[1.0,48.2515,0.02821],[1.0,48.3777,0.02825],[1.0,48.4989,0.0283],[1.0,48.6151,0.02834],[1.0,48.7264,0.02838],[1.0,48.8331,0.02842],[1.0,48.9351,0.02847],[1.0,49.0327,0.02851],[1.0,49.126,0.02855],[1.0,49.2153,0.02859],[1.0,49.3007,0.02863],[1.0,49.3826,0.02867],[1.0,49.4612,0.02871]]}}};

  return { leaps: LEAPS, wake: WAKE, stats: STATS, weeks: WEEKS, months: MONTHS, firsts: FIRSTS, play: PLAY, guides: GUIDES, help: HELP, cheer: CHEER, vax: VAX, who: WHO, msAreas: MS_AREAS, ms: MILESTONES };
})();
