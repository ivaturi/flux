// The quizzes of month 1. Each set has three: look (notice something), try (change it and work out what follows), explain (say why, or
// find the hole). Four questions for a lesson, five after every third lesson, six for the month. The words and signs a question uses
// come from lessons up to that point, and tools/test.mjs checks the sums.
const Month1Quizzes = (() => {
  const { pick, see, paper, explore, explain } = typeof Questions !== "undefined" ? Questions : require("./questions.js");
  const { sums: S, sketch } = typeof Month1 !== "undefined" ? Month1 : require("./month1.js"), C = typeof Chart !== "undefined" ? Chart : require("./chart.js");
  const clock = [[0], [30, "30 min"], [60, "1 hour"]], level = (from, to, at = 0) => ({ pts: [[from, at], [to, at]], look: "dash" });

  const lessons = [
    // ---------------- 1. The cup that slows down ----------------
    [[
      see(() => C.coffee({ label: "A cooling cup, marked early at A, halfway at B and late at C", minutes: 60, under: true, lines: [{ f: t => 20 + 70 * Math.exp(-.05 * t) }], dots: [3, 18, 50].map(t => [t, 20 + 70 * Math.exp(-.05 * t)]), notes: [[0, 20, "the room, 20°", true], ...[["A", 3], ["B", 18], ["C", 50]].map(([n, t]) => [t, 20 + 70 * Math.exp(-.05 * t), n])] }),
        "One cup, left alone for an hour.", "At which point is it losing heat fastest?", "at A", "The gap to the room is widest there, so the loss is largest. You can see it: that's where the line drops most steeply.",
        ["at B", "Compare how far A and B are from the dashed line. Which has more to lose?"], ["at C", "It's almost as cool as the room by then. How much is left to lose?"]),
      pick("A cup stands in a 20° room. You read 80°, five minutes later 74°, and five minutes after that 68.6°.", "It lost 6°, then 5.4°. What stayed the same?", "the share of the gap that it lost", "6 is a tenth of 60, and 5.4 is a tenth of 54.",
        ["the number of degrees it lost", "6, and then 5.4. Are those the same?"], ["the gap to the room", "It was 60 at first. What is it once the coffee is at 74°?"]),
      pick("Three cups stand in the same 20° kitchen: one at 85°, one at 50°, one at 20°.", "Which one stays as warm as it is?", "the one at 20°", "No gap, no loss. It still gives off heat, and gets exactly as much back.",
        ["the one at 50°", "It's 30° above the room. Does it give off more than it gets back?"], ["none, they all cool down", "Which way would a cup go that is exactly as warm as the room?"]),
      see(() => C.coffee({ label: "Two cooling curves from 90 degrees, one dropping quickly and one slowly", minutes: 120, under: true, lines: [{ f: t => 20 + 70 * Math.exp(-.03 * t) }, { f: t => 20 + 70 * Math.exp(-.006 * t), look: "thin" }], tags: [[0, 90]] }),
        "The green line is an open mug, the thin one is a flask. Both hold the same coffee, in the same room.", "What is different about the flask?", "the share of the gap it loses", "Same start, same place to end up, same kind of rule. Only the share is smaller, so it takes longer to get there.",
        ["the temperature it's heading for", "Leave the flask for a week. How warm is it then?"], ["where it starts", "Look at the left edge of the chart. Where do the two lines begin?"])
    ], [
      explore("starts", "Four cups in a 20° room. Each loses a tenth of its gap every five minutes. How much of the gap is left after half an hour?", "One cup starts with twice the gap of another. How do they compare half an hour later?", "its gap is still twice as big", "Every five minutes both lose the same share, so double stays double.",
        ["the gaps are the same by then", "Look at the cups that started at 40° and at 60°. Which gap is bigger after half an hour?"], ["its gap is now four times as big", "Compare the cups from 40° and 60°: 10.6 and 21.3. How many times is that?"]),
      pick("Iced tea at 5° stands in a warm room at 25°. Every five minutes it closes a tenth of its gap to the room.", "How much does it warm up in the first five minutes?", "2°", "The gap is 20, and a tenth of that is 2. The same rule as the coffee, from the other side.",
        ["half a degree", "That's a tenth of its own temperature. What is the gap?"], ["2.5°", "That's a tenth of the room's temperature. What is the gap?"]),
      paper("Soup at 70° stands in a 20° room. Every ten minutes it loses a fifth of its gap.", "How warm is it after 20 minutes?", "The first gap is 70 − 20 = 50. A fifth of 50 is 10, so after ten minutes it's at 60°. Now find the new gap.", "52°", "The gap goes 50, 40, 32. And 20 + 32 is 52.",
        ["50°", "That takes off 10° twice. Is the gap still 50 after the first ten minutes?"], ["60°", "Right for the first ten minutes. What is the gap now?"], ["about 45°", "That takes a fifth of 70, then a fifth of 56. A fifth of what, though?"]),
      pick("Your coffee is at 90° in a 20° room, and loses a tenth of its gap every five minutes. You'll drink it in ten minutes. Say that a dash of milk takes off 10°, whenever you pour it in.", "When do you add the milk, to have it as warm as possible?", "right away", "With the milk in, the gap is smaller, so less is lost on the way: 68.6° in the end, against 66.7°.",
        ["just before drinking", "It stays hotter for those ten minutes. What does a hotter cup do more of?"], ["it makes no difference", "Does a cup at 80° lose as much in ten minutes as one at 90°?"])
    ], [
      explain("A friend says: “20° is four times as warm as 5°. So in a fridge at 5°, coffee cools four times as fast as in a room at 20°.”", "The coffee is at 90°. What do you answer?", "Only the gap counts. From 90° it's 70 to the room and 85 to the fridge. So it starts off about a fifth faster, not four times.",
        "Work out both gaps, and compare those."),
      pick("Somebody explains: “Coffee stops cooling at 20° because by then it has run out of heat.”", "Where is the hole?", "it still gives off heat, and gets as much back", "Carry it outside on a frosty day and it cools further, so it can't have run out.",
        ["there is none, the heat is gone", "Put that cup outside at 0°. What happens to it?"], ["it's the room that is full", "Put a hotter cup next to it. Does the room take heat from that one?"]),
      pick("Three things that run down.", "Which one follows the coffee's kind of rule?", "a tyre with a tiny hole: the harder it is, the faster it leaks", "What's left decides how fast it goes, and how fast it goes changes what's left.",
        ["a big tank with a pump that takes out ten litres a minute", "Does the pump slow down as the tank gets emptier?"], ["a calendar that loses one page a day", "Does it lose fewer pages when it's thin?"]),
      explain("A hot stone falls into a cold lake.", "Explain to a child where its warmth goes, and when that stops.", "The stone gives more heat to the water than it gets back, so it cools. The closer they come to each other, the less is left over. Once they're equally warm, as much goes in as comes out, and nothing seems to happen any more.",
        "Think of both directions: what does the water give back to the stone?")
    ]],

    // ---------------- 2. Smaller steps ----------------
    [[
      see(() => C.coffee({ label: "Two ways of stepping through the same hour, one line lower than the other", minutes: 60, under: true, lines: [{ pts: [0, 1, 2, 3].map(i => [i * 20, S.inSteps(20, i * 20)]) }, { pts: Array.from({ length: 31 }, (_, i) => [i * 2, S.inSteps(2, i * 2)]), look: "thin" }], tags: [[0, 90]] }),
        "The same cup and the same rule, worked out twice.", "Which line was made with the longer steps?", "the green one, which ends lower", "A long step keeps taking off what was right at its first moment, while the gap is already shrinking. So it takes off too much.",
        ["the thin one, which ends higher", "Look for the corners. Which line runs straight for longest?"], ["you can't tell", "One line has corners you can see. What is happening between two corners?"]),
      pick("You work something out in steps, and halve the steps each time. The answers are 3.5, 3.75, 3.875 and 3.9375.", "What are they closing in on?", "4", "What's missing halves each time: a half, a quarter, an eighth, a sixteenth.",
        ["a little past 4, in the end", "What is missing to 4 each time? If you halve that again and again, do you ever pass 4?"], ["3.9375", "Halve the steps once more. Would the answer stand still?"]),
      pick("Three lists that go on for ever, each by its own simple pattern.", "Which one closes in on a single number?", "1, ½, ⅓, ¼, ⅕, …", "It's heading for 0. It never gets there, and it doesn't have to.",
        ["1, 2, 3, 4, 5, …", "Name any number you like. Does the list stay below it?"], ["1, 0, 1, 0, 1, …", "It stays small, true. But does it settle?"]),
      pick("A girl of six grows 7 cm a year. In one single step of 34 years, that makes her 238 cm taller at forty.", "What went wrong?", "the step believes that nothing changes in 34 years", "At six, 7 cm is right. A step takes what's true at its beginning and stays blind until its end.",
        ["7 cm a year is a mistake", "At six it's quite right. And at twenty-five?"], ["the step is too short", "It lasts 34 years. What changes in all that time?"])
    ], [
      explore("icedTea", "Iced tea at 0° in a 20° room warms at 2% of its gap a minute, at every moment. These are predictions, made in steps. Cut the hour finer and finer.", "With long steps, the prediction for the coffee came out too cold. And for the iced tea?", "too warm", "The same blindness, the other way up. The gap was shrinking and the step didn't see it, so it warmed the tea too much. The longest step even says 24°, warmer than the room, which no iced tea can manage.",
        ["too cold as well", "One long step says 24°. Is that above or below what the short steps say?"], ["just right", "Compare the first row with the last. Do they agree?"]),
      paper("A cup is at 100° in a 20° room, and at every moment it cools at 2% of its gap a minute. Predict 20 minutes twice: in one step, then in two steps of ten.", "Which two temperatures do you get?", "A step keeps its first gap all the way, so twenty minutes at 2% a minute is 40% of it. The gap is 80, so take off 40% of 80. For the second way take 20% of 80, find the new gap, then take 20% of that.", "68° and 71.2°", "One step takes off 32. Two steps take off 16, and then 20% of 64, which is 12.8. Both are too low: ever finer steps close in on 73.6°.",
        ["68° both times", "The first is right. After ten minutes the gap is 64. What is 20% of that?"], ["60° and 64°", "That takes 40% of 100. A share of the temperature, or of the gap?"], ["68° and 64.8°", "In the second ten minutes, does it lose more than in the first, or less?"]),
      pick("The prediction for the coffee after an hour, in steps of 10 minutes: 38.4°. In steps of 5: 39.8°. The answers close in on 41.1°.", "You made the steps half as long. What happened to the miss?", "it about halved", "From 2.7 to 1.3. Twice the work, half the miss.",
        ["it disappeared", "41.1 − 39.8. Is that nothing?"], ["it stayed about the same", "What is 41.1 − 38.4? And 41.1 − 39.8?"]),
      pick("The hour in 60 steps gives 40.8°, and in 600 steps 41.1°. Somebody wants to do it in 600 million steps. The thermometer shows tenths of a degree.", "What will they gain?", "nothing the thermometer can show", "The answer has already settled as far as anyone can measure. You choose how fine is fine enough.",
        ["a much warmer coffee", "Ten times as many steps moved it by less than 0.3. Are the jumps getting bigger or smaller?"], ["the exact number at last", "600 million steps are still steps. Does each one miss nothing at all?"])
    ], [
      explain("A weather forecast works out tomorrow in steps of a few minutes, not in one step of a day.", "Why would anyone go to all that trouble?", "A step acts as if nothing changes while it lasts. In a day the wind, the clouds and the sun all change, and they change each other. In a few minutes hardly anything does, so every step is nearly right.",
        "What does a step believe about the time it covers?"),
      pick("Somebody says: “The steps never shrink to nothing, so we can never know the answer they're heading for.”", "Where is the hole?", "you can see where they're heading without arriving", "3.9, 3.99, 3.999, … You know the number, and nobody had to finish the list.",
        ["there is none", "3.9, 3.99, 3.999, … Do you need the last one to say where it's going?"], ["the steps do become nothing in the end", "In a step that takes no time, what changes?"]),
      pick("You measure a winding coast on a map with a ruler 10 km long. Then again with one of 1 km.", "What happens to the length you find?", "it gets longer", "The short ruler follows the bays that the long one cut across. A long step misses what happens inside it, here too. One difference: the coffee's answers settle on a number, and a ragged coast's may just keep growing.",
        ["it gets shorter", "The long ruler jumps straight across a bay. What does the short one do?"], ["it stays the same", "Does a straight jump across a bay have the same length as the way round it?"]),
      explain("You've met the word limit, with coffee and with a circle.", "Explain it with something of your own, without a single number.", "Something like: you photograph a flower opening, every hour, then every minute, then every second. The film gets smoother and smoother. What the films are heading for is the limit, even though each one is still made of separate photos.",
        "Think of something you can do in rough steps, and then in finer ones. What does it come to look like?")
    ]],

    // ---------------- 3. How fast is now? ----------------
    [[
      see(() => ({ label: "Distance on a bicycle: a steep line to A, a level line to B, a gentler climb to C", name: "km ridden", x: [0, 80], y: [0, 12], xt: [[0], [20, "20 min"], [40, "40 min"], [80, "80 min"]], yt: [[0], [6], [10]], lines: [{ pts: [[0, 0], [20, 6], [40, 6], [80, 10]] }], notes: [[8, 2.4, "A", true], [28, 6, "B"], [58, 7.8, "C", true]] }),
        "A bicycle ride. The line shows how far you've ridden.", "When were you fastest?", "in part A", "6 km in 20 minutes. The steeper the line, the more road in each minute.",
        ["in part B", "Twenty minutes go by. How much further do you get?"], ["in part C, at the end", "You've come furthest by then. But those 4 km took 40 minutes. How long did the first 6 take?"]),
      pick("A car drives 80 km in one hour. At one moment the speedometer showed 110.", "Do these two disagree?", "no, 80 is only the average of the hour", "Part of the hour was slower, at a red light perhaps, and part was faster.",
        ["yes, one of them must be wrong", "Did the car drive at the same speed for the whole hour?"], ["no, a speedometer shows your top speed", "What does it show while you wait at a red light?"]),
      pick("From one moment on, you measure the average speed of a sledge. Over 1 second it's 14 metres a second, over 0.1 second 12.2, over 0.01 second 12.02.", "How fast was it at that moment?", "12 metres a second", "The averages are heading for 12: the extra shrinks from 2 to 0.2 to 0.02.",
        ["about 12.7, the average of the three", "Does the longest measurement tell you as much about that moment as the shortest?"], ["14 metres a second", "A whole second is a long time for a sledge. What happens to the number when you look for a shorter time?"]),
      pick("You're on a train without a speedometer. Posts stand beside the track, 100 metres apart. You want to know how fast you're going right now.", "What do you time?", "from one post to the next", "100 metres, divided by a few seconds. That's an average too, but over so short a time that it hardly differs from now.",
        ["the whole journey", "That includes every station. Does it tell you about now?"], ["the moment you pass a single post", "How far do you travel in one single moment? What would you divide by?"])
    ], [
      explore("before", "The falling stone again, 5 × time × time. This time the second photo is taken before the two seconds are up.", "Photos taken after two seconds gave 25, 22.5, 20.5, and closed in on 20. And photos taken before?", "they close in on 20 as well, from below", "Before two seconds it was a little slower, after them a little faster. Between the two there's room for only one number.",
        ["they close in on a smaller number", "15, 17.5, 19.5, 19.95. Where would the next one be?"], ["they never settle", "Look at the jumps: 2.5, then 2, then 0.45. Are they growing?"]),
      paper("The stone has fallen 5 × time × time metres. After 1 second that's 5 metres.", "Without the rule from the lesson: how fast is it going at 1 second?", "Find how far it has fallen at 1.1 seconds: 1.1 × 1.1 is 1.21, times 5. Take away 5, and divide by 0.1. Then try 1.01, where 1.01 × 1.01 is 1.0201.", "10 metres a second", "Until 1.1 seconds the average is 10.5, until 1.01 it's 10.05. Heading for 10.",
        ["5 metres a second", "That's the average since you let go. Was it faster or slower than that by the end?"], ["10.5 metres a second", "That's over a whole tenth of a second. What do you get for a hundredth?"], ["15 metres a second", "That's the average of the next whole second. What if you look for a much shorter time?"]),
      pick("Two square fields, one with sides of 3 metres and one with sides of 30. Every side grows by one centimetre.", "Which field gains more land?", "the big one, about ten times as much", "The strips are ten times as long, and just as thin. The corners hardly count.",
        ["both gain the same, a centimetre is a centimetre", "How long is the strip along each side?"], ["the big one, about a hundred times as much", "Its area is a hundred times as big. But how many times as long are its strips?"]),
      pick("On the Moon a stone falls about 0.8 × time × time metres. On Earth it's 5 × time × time. Time × time grows at 2 × time.", "How fast is it falling after 5 seconds?", "8 metres a second", "0.8 × 2 × 5. On Earth it would be 50.",
        ["20 metres a second", "0.8 × 25 is 20. Is that how fast it goes, or how far it has fallen?"], ["4 metres a second", "That's 20 metres in 5 seconds, the average since you let go. What about the end of the fall?"])
    ], [
      explain("Two cameras stand 10 km apart on a road where 100 km an hour is allowed. A car passes the second one 5 minutes after the first. The driver says: “Nobody measured my speed at any moment.”", "Why were they still too fast at some moment?", "At 100 all the way, 10 km takes 6 minutes. They needed only 5. If they had never gone above 100, they couldn't have made it.",
        "How long do 10 km take if you never go faster than 100?"),
      pick("Somebody says: “In an instant no time passes and you go nowhere. So your speed is 0 divided by 0, and that's nonsense.”", "Where is the hole?", "you never divide by 0, you see where the averages are heading", "Every average uses a real bit of time. Only the place they're heading for belongs to the instant.",
        ["0 divided by 0 is simply 0", "Then a speedometer would always show 0. Does it?"], ["an instant does last a little while", "How long, then? And how fast are you in the first half of it?"]),
      pick("A bath is filling, and somebody asks three questions about it.", "Which answer is a derivative?", "how many litres a minute run in at this moment", "How fast something changes at this very instant.",
        ["how many litres are in it now", "That's how much. Which answer tells you how fast?"], ["how many litres have run in since noon", "That's a total. How fast is it going right now?"]),
      explain("A nurse says: “This child weighs 20 kilos.” Another says: “This child is gaining 200 grams a month.”", "Which of the two is the derivative, and why would you want to know both?", "The gain is: it says how fast the weight is changing. (Strictly it's an average over a month, but a child's growth hardly changes in that time.) The weight says where the child is, the gain says where things are going. A child can weigh just enough and have stopped growing.",
        "One tells you how much, the other how fast. What can you only see with the second?")
    ]],

    // ---------------- 4. Reading hills ----------------
    [[
      see(() => ({ label: "A hill marked A on the climb, B at the top and C on the way down", hi: .5, x: [0, 10], y: [0, 1.5], lines: [{ f: S.hill }], dots: [1, 3, 6].map(x => [x, S.hill(x)]), notes: [["A", 1], ["B", 3], ["C", 6]].map(([n, x]) => [x, S.hill(x), n]) }),
        "A path over a hill, walked from left to right.", "Where is the slope largest?", "at A", "The climb is steep there. How high you are doesn't come into it.",
        ["at B", "That's where you're highest. Lay a ruler against the curve there. How does it lie?"], ["at C", "Are you going up or down there? Is that slope above zero?"]),
      see(() => ({ label: "A slope that falls steadily, from 2 at the start through zero at 4 km to minus 2 at 8 km", name: "slope of the path", hi: .6, x: [0, 8], y: [-2.5, 2.5], xt: [[0], [4, "4 km"], [8, "8 km"]], yt: [[-2, "−2"], [0], [2]], lines: [level(0, 8), { f: x => 2 - x / 2 }] }),
        "Careful: this is not the hill. It's the slope of the hill, along the path.", "Where is the top of the hill?", "at 4 km", "Above the line you climb, below it you go down. The top is where you change from one to the other.",
        ["at the start, where the line is highest", "The climb is steepest there. Can you be at the top while you're still climbing?"], ["at 8 km, where it ends", "From 4 km on the slope is below zero. Which way are you going?"]),
      pick("Halfway across the Atlantic, the slope of a plane's height is zero for two hours.", "What is the plane doing?", "flying level", "Its height stands still. Its slope says nothing about how high it is, or how fast it goes forward.",
        ["hanging still in the air", "It's the slope of its height that is zero. What doesn't change, then?"], ["coming down slowly", "Would the slope be zero, or a little below it?"]),
      pick("A mountain road, 2,000 metres up, climbs 1 metre in every 100. A street down by the sea climbs 10 metres in every 100.", "Which has the larger slope?", "the street by the sea", "How high and how steep are two different questions.",
        ["the mountain road", "It's very high up. But how much higher do you get in 100 metres?"], ["they can't be compared", "Both say how much you climb in 100 metres. Which is more?"])
    ], [
      explore("tides", "Four coasts, where high tide comes at three o'clock but reaches a different height. The ruler shows how fast the water rises at midnight, its fastest moment.", "One tide goes twice as high as another, in the same time. What about its fastest rise?", "it's twice as fast", "Every bit of the climb is stretched to double, in the same hours.",
        ["it's the same, the tide takes as long", "Compare 1 metre with 2. The hours are the same. And the metres?"], ["it's four times as fast", "Look at the rows for 1 and 2 metres. How many times bigger is the second?"]),
      { ...paper("Copy this valley: down, a bottom in the middle, then up again just as it came.", "Under it, draw its slope as a curve: below the line where it goes down, above it where it climbs.", "Start with the bottom: the slope there is zero, so your curve crosses the line right below it. Then the left edge, where it goes down most steeply. That is the lowest point of your curve.",
        sketch(x => x - 5, "A line that rises from below zero to above it"), "Down means below the line, the bottom crosses it, and up means above it.",
        [sketch(x => (x - 5) ** 2, "The valley itself, all above the line"), "That's the valley again. On the way down, is its slope above the line or below it?"], [sketch(x => 5 - x, "A line that falls from above zero to below it"), "This one starts above the line. Does the valley begin by climbing?"]),
        drawn: true, draw: () => ({ label: "A valley with its bottom in the middle", hi: .5, x: [0, 10], y: [0, 26], lines: [{ f: x => (x - 5) ** 2 }] }) },
      pick("You throw a ball straight up at 20 metres a second. Leave out the air. Its height has that slope at first, and every second the slope drops by 10.", "When is the ball highest?", "after 2 seconds", "20, then 10, then 0. A moment later it's below zero, and the ball is coming down.",
        ["after 1 second", "Its slope is still 10 then. Which way is it moving?"], ["after 4 seconds", "By then the slope is −20. What does a slope below zero mean?"]),
      pick("The level of a pond changes smoothly, and its slope drops steadily. At 8 o'clock the slope is 3 centimetres an hour, at 9 it's 1, at 10 it's −1.", "When was the water highest?", "between 9 and 10", "Going from 1 to −1, the slope has to pass through zero. That's the top.",
        ["at 8, when the slope was highest", "It was rising fastest then. What did the water do during the next hour?"], ["at 10", "The slope is −1 by then. Was the water higher or lower a moment before?"])
    ], [
      explain("A country is losing jobs. The number of people out of work still rises, but more slowly every month. A minister says: “We've turned the corner.”", "Have they?", "Not yet. The number turns where its slope is zero, and the slope is still above zero, so it still goes up. But it's a good sign: before a curve can turn, its slope has to shrink to zero.",
        "Which way does the number still go, as long as its slope is above zero?"),
      pick("Somebody says: “Where the slope is zero, you're at the top.”", "Where is the hole?", "it could also be a bottom, or a level stretch", "Zero only means that nothing changes at that moment. What comes before and after tells you the rest.",
        ["there is none", "Low tide. How fast does the water move at that moment?"], ["at the top the slope isn't really zero", "If it were still a little above zero, what would happen a moment later?"]),
      pick("In Stockholm the days get longer by about five minutes a day in late March. Around the longest day in June they hardly change at all.", "Why is that?", "June is the top of the curve, and a top is flat", "Day length rises and falls over the year, much like a slow tide. It moves fastest in between, at the end of March.",
        ["the days are too long to grow any faster", "What is the slope of a curve just where it turns?"], ["the Earth is closest to the Sun in June", "It's furthest away around then, in fact. Think of day length as a curve over the year. What does it do at its highest point?"]),
      explain("You're on a path in thick fog. You see nothing but the ground under your feet, and it's level.", "How do you find out whether you're on a top or in a hollow?", "Level only says that the slope is zero here. I walk a little way along the path, forward and back. If it goes down on both sides, it's a top. If it goes up on both sides, it's a hollow. Up on one side and down on the other: neither, only a level spot on a climb.",
        "What does the slope do just before a top, and just after it?")
    ]],

    // ---------------- 5. Adding it back up ----------------
    [[
      see(() => ({ label: "The speed of a tram: up to 10 in ten seconds, level until 30, back to zero at 40", name: "metres a second", hi: .6, x: [0, 40], y: [0, 13], xt: [[0], [10, "10 s"], [30, "30 s"], [40, "40 s"]], yt: [[0], [5], [10]], areas: [{ f: t => Math.min(t, 10, 40 - t), from: 0, to: 40 }], lines: [{ f: t => Math.min(t, 10, 40 - t) }] }),
        "A tram goes from one stop to the next. The line shows its speed.", "Where in this picture is the distance between the stops?", "the space under the line", "Speed × time, one thin slice after another. Here it comes to 300 metres.",
        ["the height of the line at the end", "At the end it's zero: the tram stands still. Did it go nowhere?"], ["the highest point of the line", "That's the top speed. Would a tram that kept it up for longer get further?"]),
      see(() => ({ label: "A speed that falls from 20 to 0, with five boxes that stick out above the line", name: "metres a second", x: [0, 10], y: [0, 22], xt: [[0], [5, "5 s"], [10, "10 s"]], yt: [[0], [10], [20]], bars: [0, 1, 2, 3, 4].map(i => [i * 2, i * 2 + 2, 20 - 4 * i]), lines: [{ f: t => 20 - 2 * t }] }),
        "A car brakes. Each box is as tall as the speed at the beginning of its slice.", "Added up, do the boxes give the right distance?", "no, too much", "They pretend that the car hasn't slowed down yet. All the bits above the line are road it never drove.",
        ["no, too little", "That was the car pulling away. Do these boxes lie below the line, or stick out above it?"], ["yes, exactly", "Look at the corners above the line. Did the car drive those metres?"]),
      pick("It rains 2 millimetres an hour for three hours, then 5 millimetres an hour for one hour.", "How much is in the rain gauge?", "11 millimetres", "Two boxes: 2 × 3 and 5 × 1.",
        ["7 millimetres", "That adds 2 and 5. How long did each kind of rain last?"], ["28 millimetres", "That's 7 × 4. Did it ever rain 7 millimetres an hour?"]),
      pick("Three things you could want to know about water.", "Which one do you get by adding up thin slices?", "how much ran through a pipe today, from its litres a second", "Litres a second × a few seconds, over and over. How fast, added up into how much.",
        ["how fast the tap runs, from how the level rises", "Here you know how much, and want how fast. Which direction is that?"], ["how deep a pond is, with a stick", "One look at the stick tells you. Is there any “how fast” in it?"])
    ], [
      explore("braking", "A car brakes from 20 metres a second to a standstill, in ten seconds. Cut the time into slices.", "The car that pulled away had sums that climbed to 100 metres. What about these?", "they come down to 100 metres", "It's the same triangle, turned around. Pulling away or braking, it takes the same road.",
        ["they come down to 101 metres", "That's with a hundred slices. What would a thousand do?"], ["they stay at 200 metres", "That's with a single slice, as if it never braked. What do the others say?"]),
      paper("A sledge starts from rest, and its speed is 4 × the seconds since the start. So at 0, 1, 2 and 3 seconds it does 0, 4, 8 and 12 metres a second.", "How far does it get in 3 seconds? First with three boxes, each as tall as the speed at its start, then exactly.", "Each box is 1 second wide: 0, 4 and 8 tall. For the exact answer draw the line. The space under it is a triangle, half of a box 3 wide and 12 tall.", "12 metres, and exactly 18", "0 + 4 + 8 is 12. And half of 3 × 12 is 18.",
        ["24 metres, and exactly 18", "Those boxes use the speed at the end of each second. What do the speeds at the start give?"], ["12 metres, and exactly 36", "36 is the whole box, 3 × 12. How much of it lies under the line?"], ["12 metres, and exactly 12", "Do the boxes fill all the space under the line?"]),
      see(() => ({ label: "A tap at 10 litres a minute for five minutes, then turned down steadily to nothing at nine minutes", name: "litres a minute", hi: .6, x: [0, 10], y: [0, 13], xt: [[0], [5, "5 min"], [9, "9 min"]], yt: [[0], [5], [10]], lines: [{ pts: [[0, 10], [5, 10], [9, 0]] }] }),
        "A tap runs 10 litres a minute for five minutes. Then you turn it down, steadily, until it stops four minutes later.", "How much water is that?", "70 litres", "A box of 5 × 10, and a triangle: half of 4 × 10.",
        ["90 litres", "That's 10 a minute for all nine. Did it run at full strength to the end?"], ["50 litres", "That's the first five minutes. Did nothing run after that?"]),
      pick("A car drives forward at 5 metres a second for 4 seconds, then backwards at 5 metres a second for 2 seconds. On the chart, backwards is a speed below zero.", "How far is it from where it began?", "10 metres", "20 forward, 10 back. Space below the zero line counts as taking away.",
        ["30 metres", "That's how much road went under the wheels. Where does the car stand now?"], ["20 metres", "That's where it stood after 4 seconds. And then?"])
    ], [
      explain("A solar panel gives a different power at every moment: the sun climbs, clouds pass.", "How would you find out how much electricity it made today?", "Cut the day into slivers so short that the sun hardly changes in one. In each, power × time makes a thin box. Add up all the boxes. The thinner they are, the closer it comes.",
        "What would be easy if the power never changed? How can you make that nearly true?"),
      pick("Somebody says: “Boxes always leave out a little bit under the line. So adding up can only ever give a number that's nearly right.”", "Where is the hole?", "the bits left out shrink to nothing, so you see the exact number", "No single sum is exact. The number they're all heading for is.",
        ["there is none", "90, 95, 99, 99.9, … Which number are they heading for?"], ["you should use boxes that are too tall instead", "Then every sum is a little too big. Does that make any of them exact?"]),
      see(() => ({ label: "Two runners: one slows from 6 to 2 metres a second, the other speeds up from 2 to 6", name: "metres a second", x: [0, 10], y: [0, 8], xt: [[0], [5, "5 s"], [10, "10 s"]], yt: [[0], [2], [4], [6]], lines: [{ f: t => 6 - .4 * t }, { f: t => 2 + .4 * t, look: "thin" }] }),
        "Two runners start together. The green line begins fast and tires, the thin one begins slowly and speeds up.", "Who is ahead after ten seconds?", "nobody, they're side by side", "The space under both lines is 40. Green was ahead all the way, and at the last moment the thin line draws level.",
        ["the green line, who was ahead from the start", "Green got further at first, true. What happens in the second half? Compare the space under each line."], ["the thin line, who is faster at the end", "It is faster now. But how much ground was there to make up?"]),
      explain("A map shows a lake with a ragged shore. All you have is paper with small squares, and paper with tiny ones.", "How do you find the lake's area, and what does it have to do with today?", "Count the squares that lie wholly in the lake. Along the shore you miss a bit. With the tiny squares you miss less. The number these counts close in on is the area. Thin boxes under a line do just the same.",
        "Which squares are easy to count? What could you do about the ones on the shore?")
    ]],

    // ---------------- 6. There and back ----------------
    [[
      see(() => ({ label: "Distance so far: steep at A, nearly level at B, steep again at C", name: "metres in total", hi: .6, x: [0, 8], y: [0, 28], xt: [[0], [4, "4 s"], [8, "8 s"]], yt: [[0], [10], [20]], lines: [{ f: S.total }], dots: [1.6, 4.7, 7.5].map(t => [t, S.total(t)]), notes: [["A", 1.6], ["B", 4.7], ["C", 7.5]].map(([n, t]) => [t, S.total(t), n, true]) }),
        "This is the distance so far, not the speed.", "When was the speed lowest?", "at B", "The total grows most slowly there. Its slope is the speed.",
        ["at A, where the total is still small", "The total is small, yes. But how fast is it growing?"], ["at C", "The curve is steep there. What does a steep total say about the speed?"]),
      pick("You note how far you've walked in total at the end of each day: 3 km, 5 km, 9 km, 10 km.", "How far did you walk on the third day?", "4 km", "From 5 to 9. Taking differences pulls a total apart: 3, 2, 4, 1. Adding those up puts it back.",
        ["9 km", "That's everything up to the third day. Where were you the evening before?"], ["3 km", "That's 9 shared out over three days. Was every day the same?"]),
      pick("Two cyclists ride the same way along the same road, at exactly the same speed as each other at every moment of the day.", "Are they always side by side?", "only if they started side by side", "Equal speeds keep the distance between them the same. Whatever it was in the morning, it still is.",
        ["yes", "What if one of them set off from 5 km further along the road?"], ["no, that can't be known", "You do know something. Can the distance between them ever change?"]),
      pick("The electricity meter in the cupboard shows a total: every kilowatt-hour since it was put in.", "How do you use it to find out how much power the house is drawing now?", "read it twice, a short time apart", "What it gained, divided by the time. Over a short time that's nearly the slope of the total, and the slope is the power.",
        ["read it once, carefully", "One reading tells you the total. Does it say how fast it's growing?"], ["add up all your old readings", "They're totals already. What would tell you how fast it's going now?"])
    ], [
      explore("headStart", "A cyclist rides at 2t metres a second. Give them a head start, and look at the ruler at three seconds.", "Which head start makes the cyclist fastest at three seconds?", "none, it's always 6 metres a second", "The head start lifts the whole curve and bends nothing. That's why slopes can't tell you where something began.",
        ["the largest", "The curve is highest then. Read the last column again: is it any steeper?"], ["no head start at all", "Read the last column again. Is the first row different from the others?"]),
      paper("The slope of t³ is 3t². Water runs into a tank at 3t² litres a minute, where t is the minutes since the start. There were already 10 litres in it.", "How much is in the tank after 2 minutes?", "Adding up 3t² gives t³. Put in 2 for t: 2 × 2 × 2. Then remember what was there.", "18 litres", "8 ran in, and 10 were there.",
        ["8 litres", "That's what ran in. Was the tank empty?"], ["22 litres", "12 is how fast it runs at 2 minutes. How much has run in by then?"], ["16 litres", "3 × 2 is 6, but t³ is t × t × t. What is that for 2?"]),
      pick("You throw a stone down into a well at 3 metres a second, so its speed is 3 + 10t. Adding up 3 gives 3t, and adding up 10t gives 5t².", "How deep is it after 2 seconds?", "26 metres", "3 × 2 is 6, and 5 × 4 is 20. Two easy sums, put together.",
        ["23 metres", "3 + 20 is its speed at 2 seconds. How far has it gone?"], ["20 metres", "That's a stone you simply let go. What did the throw add?"]),
      pick("All you know about a curve is that its slope is zero, everywhere.", "What does it look like?", "a level line, at a height you can't know", "Nothing ever changes, so it stays where it began. And where that was, slopes don't say.",
        ["a level line at zero", "Would a level line at 7 have another slope?"], ["it could look like anything", "Could it climb anywhere, even a little, with a slope of zero?"])
    ], [
      explain("A ship in fog knows exactly how fast and which way it moves over the sea floor at every moment, but its satellite receiver is broken.", "What can it work out, what can't it, and what would fix that?", "Add up speed × time, sliver by sliver, and it knows exactly how far it has come, and which way. It can't know where that is unless it knows where it set out. One known starting point is enough.",
        "What do you get when you add up speeds? What gets lost?"),
      pick("Somebody says: “If two curves have the same slope everywhere, they're the same curve.”", "Where is the hole?", "one can lie higher than the other", "t² and t² + 7 are both 2t steep. The same shape, with another beginning.",
        ["there is none", "Draw t². Now draw it again, 7 higher. Which one is steeper?"], ["they can touch in only one point", "They're equally steep all along. Can the space between them change?"]),
      pick("A country has a debt. Every year it spends more than it earns, and borrows the difference.", "If the debt is like the distance, what is like the speed?", "what is borrowed each year", "It's the slope of the debt. Borrow half as much as last year, and the debt still grows, only more slowly.",
        ["the debt from before all this began", "That's the starting point, the 7 metres from the door. What makes the debt grow?"], ["the debt itself", "That's the total. What tells you how fast it's growing?"]),
      explain("A bath, a tap and a ruler.", "Use them to explain why adding up and taking slopes undo each other, and what gets lost.", "The tap says how fast water runs in. Add that up and I know how much the water rose. Watch how fast it's rising, and I have the tap back. But from the tap alone I can't tell whether there was water in the bath to begin with.",
        "Which one says how fast, and which says how much? How do you get from one to the other?")
    ]],

    // ---------------- 7. What grows like itself ----------------
    [[
      see(() => ({ label: "Two lines that both begin at 1: a straight one, and one that bends upwards", x: [0, 2], y: [0, 8], xt: [[0], [1, "1 h"], [2, "2 h"]], yt: [[1], [4], [8]], lines: [{ f: Math.exp }, { f: t => 1 + 1.72 * t, look: "thin" }], dots: [[0, 1]] }),
        "Two things that grow. After an hour they're level.", "Which one grows by a share of itself?", "the green one, which bends upwards", "The more there is, the more it gains, so it gets steeper as it gets higher.",
        ["the thin one, which is straight", "It gains the same in every minute. Does it care how much is already there?"], ["both of them", "Look at how steep each one is, at the start and at the end. Which one changes?"]),
      pick("Savings, looked at once a year: 100, 110, 121, 133.1.", "What happens each year?", "a tenth of what's there is added", "10, then 11, then 12.1. The gains grow because the savings do.",
        ["10 is added", "That fits the first year. And the second?"], ["there's no pattern in it", "Divide each gain by what was there before it. What do you get?"]),
      pick("The curve e<sup>t</sup> has just reached a height of 5.", "How steep is it there?", "5", "As steep as it is high, everywhere. That's what makes it special.",
        ["2.718", "That's e itself, how steep it is when its height is e. How high is it now?"], ["you'd need to know t", "You'd need it for almost any other curve. What do you know about the slope of this one?"]),
      pick("Say that a bowl of dough doubles every hour. It was mixed at six in the morning, and at noon the bowl is full.", "When was it half full?", "at eleven", "One more doubling, and it's full. Most of the growing happens at the very end.",
        ["at nine", "That's halfway in time. How many doublings are still to come at nine?"], ["at ten", "From ten to noon is two hours. If it's half full at ten, what is it at eleven?"])
    ], [
      explore("losing", "1 krona that loses 100% a year. Taken at once, nothing is left. Taken as 50% twice, a quarter is. Take it in ever smaller parts.", "What is left in the end, however finely you cut it?", "about 0.37, which is 1 ÷ 2.718", "Growing led to e, shrinking leads to 1 ÷ e. It's written e<sup>−1</sup>, and you'll meet it again.",
        ["nothing at all", "That's when it's taken in one go. What do the finer rows say?"], ["a little less each time you cut finer", "Read the last column from top to bottom. Which way does it go?"]),
      paper("You put 200 kronor in the bank, at 10% a year, paid once a year on all that's there.", "How much do you have after three years?", "Adding 10% is the same as multiplying by 1.1. So 200 becomes 220. Then 10% of 220 is 22. One more to go.", "about 266", "220, then 242, then 266.2.",
        ["260", "That's 20 three times. Does the second year's interest also count the first?"], ["242", "That's after two years. What does the third add?"], ["about 293", "That's after four years. How many did you need?"]),
      pick("The curve 3e<sup>t</sup> is e<sup>t</sup>, made three times as high everywhere.", "How steep is it at a moment when its height is 12?", "12", "Three times as high, and three times as steep. So steep and high still agree.",
        ["4", "That's the slope of e<sup>t</sup> at that moment. What does stretching it to three times its height do to the slope?"], ["36", "The 3 is already in the 12. How steep is something that is its own slope?"]),
      pick("Savings grow by 3% a year, all the time: like e<sup>0.03t</sup>.", "There are 1,000 kronor now. How fast are they growing at this moment?", "30 kronor a year", "The slope is k times the height: 0.03 × 1,000. A year from now it will be a little more.",
        ["3 kronor a year", "3% of what?"], ["1,000 kronor a year", "That would be k = 1, all of itself every year. What is k here?"])
    ], [
      explain("A rumour goes round a big school. For days hardly anyone has heard it. Then suddenly it's everywhere. Yet nothing about the pupils has changed.", "How can that be?", "Everyone who knows it tells a few others. When few know, few are told. When many know, many are told. It grew like itself from the first day, and at the start itself was tiny. (It can't go on: once most have heard it, there's hardly anyone left to tell.)",
        "How many new people hear it when only two know it? And when two hundred do?"),
      pick("Somebody says: “Mathematicians picked 2.718 because it's a handy number.”", "Where is the hole?", "it's the only one whose curve is as steep as it is high", "Nobody picked it. Multiply by 2 every second and the slope is always less than the height, by 3 and it's always more.",
        ["there is none", "Try 2 instead. Its slope is only 0.69 times its height. Does that do the same job?"], ["it was measured, not picked", "What did you measure to find it? It came from cutting a year ever finer."]),
      pick("Three things that change.", "Which one does not change like itself?", "a bath under a running tap", "The tap doesn't know how full the bath is. It adds the same every minute, and that draws a straight line.",
        ["bacteria with plenty of food", "Twice as many bacteria. How many new ones do they make?"], ["the gap between coffee and room", "2% of the gap a minute. Does the loss depend on what's there?"]),
      explain("Your uncle says: “5% a year, for 20 years, makes 100%. So my money will double.”", "Is he right?", "It more than doubles. Each year's 5% also counts the 5% of the years before. 100 turns into about 265, not 200. He added where he should have multiplied.",
        "What does the second year's 5% count, apart from what he first put in?")
    ]],

    // ---------------- 8. The coffee in one line ----------------
    [[
      pick("A cup follows the rule T′ = −0.1 (T − 5).", "What do you know about the place where it stands?", "it's 5° there", "At 5 the bracket is zero, so nothing changes any more. That's where it's heading.",
        ["it's 0.1° there", "0.1 is the share it loses. At which T does the change become zero?"], ["nothing, that's only about the cup", "At which T would the cup stop changing? What must be true of its surroundings?"]),
      see(() => C.coffee({ label: "Three curves from 90, 55 and 0 degrees that all bend towards 20", minutes: 120, lines: [90, 55, 0].map(s => ({ f: t => S.smooth(t, s) })), dots: [90, 55, 0].map(s => [0, s]) }),
        "Three drinks in the same room, in the same kind of cup.", "What do these three curves have in common?", "one rule, with three different starts", "The rule T′ = −0.02 (T − 20) allows all of them. The start picks out one.",
        ["one start, with three different rules", "Look at the left edge. Do they begin at the same place?"], ["nothing, one of them even goes up", "Below 20 the gap is negative. What does the rule say then?"]),
      pick("A cup cools like T = 20 + 40 e<sup>−0.02t</sup>.", "How warm was it at the start?", "60°", "At t = 0, e<sup>0</sup> is 1. So 20 + 40.",
        ["40°", "That's the gap at the start. How warm is the cup itself?"], ["20°", "That's where it ends up. What is e<sup>−0.02t</sup> when t is 0?"]),
      pick("Something follows the rule G′ = 0.05 G, and it starts above zero.", "What does it do?", "it grows, at 5% of itself, all the time", "No minus sign: the more there is, the faster it climbs.",
        ["it shrinks, at 5% of itself", "The coffee's gap had a minus sign in its rule. Is there one here?"], ["it grows by 0.05 every time", "That would be G′ = 0.05. What does the G on the right-hand side do?"])
    ], [
      explore("halving", "Four cups at 90°, in the same 20° room. Each cools at a different share of its gap a minute. How long until half of the gap is gone?", "Make the share twice as big. How long until half of the gap is gone?", "half as long", "Twice the share does in one minute what took two. Only k × t counts.",
        ["a quarter as long", "Compare the rows for 0.01 and 0.02. How many times shorter is the second?"], ["the same, half is half", "Read the last column. Does a leaky cup take as long as a good one?"]),
      paper("Iced tea at 5° stands in a 20° room, with k = 0.02 a minute. You may use that e<sup>−1</sup> is about 0.37.", "Write its solution in one line. How warm is it after 50 minutes?", "The general line is room + (start − room) e<sup>−kt</sup>. What is 5 − 20? Keep the minus sign.", "T = 20 − 15 e<sup>−0.02t</sup>, about 14°", "The gap is −15, and 0.37 of it is left: 20 − 5.55 is 14.45.",
        ["T = 20 + 15 e<sup>−0.02t</sup>, about 26°", "Put in t = 0. Does it start at 5°?"], ["T = 5 + 20 e<sup>−0.02t</sup>, about 12°", "Put in t = 0. Then wait a very long time. Where does it start, and where does it end?"], ["T = 5 + 15 e<sup>−0.02t</sup>, about 11°", "Put in t = 0. Is that the tea, or the room?"]),
      pick("The rule is T′ = −0.02 (T − 20). Right now the coffee is at 70°.", "How fast is it cooling?", "by 1° a minute", "The gap is 50, and 2% of that is 1. You don't need the solution for that, only the rule.",
        ["by 1.4° a minute", "That's 0.02 × 70. What goes in the bracket?"], ["by 0.02° a minute", "That's the share. A share of what?"]),
      pick("A cup in a 20° room is 40° above it. Ten minutes later it's 20° above it.", "And ten minutes after that?", "10° above the room", "Half of the gap went in ten minutes. So half of what's left goes in the next ten.",
        ["as warm as the room", "That takes off 20 again. Does it still lose as much when the gap is smaller?"], ["5° above the room", "That's two halvings from 20. How many fit into ten minutes?"])
    ], [
      explain("P′ = 0.01 P, and P = 8,000 at the start. P is the number of people in a town, and t counts years.", "Read this aloud to someone who has never seen such a line. What does it say, and what do you get out of it?", "The town has 8,000 people, and at every moment it grows at 1% of itself a year. That's all you need: it settles how many there are at any later moment, P = 8,000 e<sup>0.01t</sup>, as long as the rule holds.",
        "Say each sign in words: P′ is how fast the number of people changes. What does it depend on?"),
      pick("Asked for the solution of the coffee's equation, somebody answers: “41.1°.”", "What's missing?", "all the other moments: a solution is a whole curve", "41.1° is right after an hour. The solution tells you every moment, from the first to the last.",
        ["nothing, that's the solution", "How warm is it after 10 minutes? Does 41.1 tell you?"], ["more decimals", "However many you add, which moment does the number speak about?"]),
      pick("You take a pie out of the oven and want to work out when it will be at 40°.", "What do you need to know?", "how warm it is, how warm the room is, and how leaky the pie is", "Start, room and k: the three sliders of the very first cup.",
        ["how warm it is and how warm the room is", "One pie stands open, the same pie is wrapped in a towel. Are they ready at the same time?"], ["only how fast it's cooling now", "Will it still cool that fast in ten minutes?"]),
      explain("A friend wants to check T = 20 + 70 e<sup>−0.02t</sup>. They put in t = 0, get 90, and say: “Proven!”", "What have they checked, and what haven't they?", "They've checked the start. But 20 + 70 e<sup>−5t</sup> begins at 90 too, and so does a straight line from 90. A solution must also obey the rule: at every moment its slope has to be −0.02 times its gap.",
        "Can you think of another curve that starts at 90? What would tell the two apart?")
    ]]
  ];

  const upTo = {
    // ---------------- Lessons 1 to 3 together ----------------
    3: [[
      see(() => C.coffee({ label: "The coffee's smooth curve with a ruler laid against it after ten minutes", minutes: 60, under: true, lines: [{ f: t => S.smooth(t) }, { pts: [[-4, S.smooth(10) + 14 * .02 * (S.smooth(10) - 20)], [30, S.smooth(10) - 20 * .02 * (S.smooth(10) - 20)]], look: "thin" }], dots: [[10, S.smooth(10)]] }),
        "A ruler lies against the coffee's curve, ten minutes in.", "What does the steepness of the ruler tell you?", "how fast the coffee is cooling at that moment", "The derivative, for coffee instead of a stone.",
        ["how warm the coffee is at that moment", "That's how high the point is. What does steep mean here?"], ["how fast it cooled over those ten minutes, on average", "That would be a line from the start to the point. Where does this ruler touch?"]),
      pick("The rule says that at 90° the coffee loses 1.4° a minute. You measure ten minutes: it lost only 12.7°, which is 1.27° a minute.", "Is the rule wrong?", "no, the gap shrank during those ten minutes", "The rule speaks about this very moment. Ten minutes later the gap is smaller, and so is the loss.",
        ["yes, a little", "What would you measure in the very first second?"], ["no, the thermometer must be wrong", "Suppose it's right. What changed between the first minute and the tenth?"]),
      pick("Somebody shows you a photo of a thermometer in a cup. It says 60°. You know nothing else.", "What can't you tell from it?", "whether the cup is warming or cooling", "One photo holds no speed. A second one, a moment later, would.",
        ["how warm the cup was at that moment", "What does the thermometer in the photo say?"], ["there's nothing you can't tell", "Is it on its way up or on its way down?"]),
      pick("A phone uses 8% of a full battery every hour, whatever it has left.", "Does it run down the way coffee cools?", "no, it loses the same amount every hour", "8% of a full battery is always the same. The coffee loses a share of what's left, so its loss shrinks.",
        ["yes, both lose a percentage", "A percentage of what? Of a full battery, or of what's still in it?"], ["yes, both slow down in the end", "Does the phone lose less in the last hour than in the first?"]),
      pick("You work out a cup in steps. In one step you get 52°, in two 52.4°, in four 52.6°.", "What do the finer steps catch that the long one missed?", "the gap shrinking along the way", "Each new step looks again. The more often you look, the less you miss, and the answers close in on 52.7°.",
        ["heat coming from somewhere else", "It's the same cup and the same rule. What does a step do that real coffee doesn't?"], ["the room getting colder", "The room doesn't change. What does?"])
    ], [
      explore("cooling", "Coffee at 90° in a 20° room. You want to know how fast it's cooling at the very start, so you measure for a shorter and shorter time.", "Where are these averages heading, and why there?", "to 1.4° a minute, which is 2% of the gap of 70", "So the rule “2% of the gap a minute” is a rule for one instant. The derivative was in it all along.",
        ["to 1.27° a minute, the longest measurement is the most reliable", "In ten minutes the coffee has changed a lot. Which row looks most closely at the start?"], ["to 0, because in no time nothing is lost", "The loss shrinks, and so does the time. What do you get when you divide one by the other?"]),
      paper("A tank holds 1,000 litres. At every moment it leaks at a tenth of what's in it a day. Predict in steps of one day.", "How much do your steps say is left after three days?", "A tenth of 1,000 is 100, so 900 are left. Then take a tenth of 900.", "729 litres", "1,000, 900, 810, 729. The leak slows down during each day too, so smaller steps give a little more. They close in on about 741.",
        ["700 litres", "That takes off 100 three times. How much is there to leak on the second day?"], ["810 litres", "That's after two days. What leaks on the third?"], ["about 656 litres", "That's after four days. How many did you need?"]),
      pick("The stone again: 5 × time × time metres. After 2 seconds it has fallen 20 metres, after 4 seconds 80.", "What was its average speed between those two moments?", "30 metres a second", "60 metres in 2 seconds. It's also exactly its speed at 3 seconds, in the middle.",
        ["20 metres a second", "That's 80 ÷ 4, the average since you let go. How far did it fall from 2 to 4 seconds?"], ["40 metres a second", "That's how fast it is at the end. Was it that fast all the way?"]),
      pick("Coffee at 40° in a 20° room. You open the window, and the room drops to 10°.", "What happens to the loss at that moment?", "it becomes half as large again", "The gap goes from 20 to 30. The coffee itself hasn't changed yet.",
        ["it doubles, because the room is half as warm", "What was the gap before, and what is it now?"], ["nothing yet, the coffee is still at 40°", "The coffee is the same. Is the gap?"]),
      pick("You and a friend work out the same cup for an hour. You take steps of 30 minutes, your friend steps of one minute.", "Who ends up with the warmer coffee?", "my friend", "My steps keep taking off what was right half an hour ago. So I cool the cup too much.",
        ["I do, I take away less often", "Less often, but how much each time? And with which gap?"], ["nobody, it's the same rule", "The rule is the same. How often does each of you look at the gap?"])
    ], [
      explain("T′ is how fast the coffee's temperature changes right now.", "Say the coffee's rule with that idea, in plain words. Why does it have to be “right now” and not “in the next five minutes”?", "At every moment, the coffee cools by 2% a minute of the gap it has at that moment. In five minutes the gap has already changed, so a rule for five minutes is always a little off. For this instant it's exactly true.",
        "What happens to the gap during those five minutes?"),
      pick("Somebody says: “The coffee lost 49° in an hour. So it's now cooling at 49° an hour.” The coffee is at 41° by now, in a 20° room, and cools at 2% of its gap a minute.", "Where is the hole?", "49° is the average of the hour, and by now it's losing much less", "At 41° the gap is 21, and 2% of that is 0.42° a minute. That's about 25° an hour, and falling.",
        ["there is none", "Did it lose as much in the last minute as in the first?"], ["it must be cooling faster by now", "Is the gap bigger or smaller than at the start?"]),
      pick("A boat's engine is switched off. Every second it loses a tenth of the speed it still has.", "What here is like the gap between coffee and room?", "its speed", "It loses a share of what's left, and it's heading for zero: standing still.",
        ["the distance it has gone", "Does it lose a tenth of its distance? What gets smaller?"], ["the time since the engine stopped", "Time just goes on. What shrinks by a share of itself?"]),
      explain("A film is made of still photos, 24 every second. Yet you see things move.", "What do the photos have in common with small steps, and with speed right now?", "In each photo nothing moves, just as a step pretends that nothing changes. Between two neighbours there's only a tiny difference. That difference, divided by a 24th of a second, is almost the speed at that moment. With more photos it gets closer.",
        "What does one photo pretend? And what can you find out from two that lie close together?"),
      pick("A speed camera takes two photos, a hundredth of a second apart. A driver says: “That's an average, not my speed.”", "What's the best answer?", "over so short a time, the average hardly differs from the speed", "Strictly the driver is right, and it doesn't help: in a hundredth of a second a car can't change its speed by much.",
        ["the driver is right, so it doesn't count", "How much can a car speed up in a hundredth of a second?"], ["the camera measures the instant itself", "It takes two photos. How much time lies between them?"])
    ]],

    // ---------------- Lessons 1 to 6 together ----------------
    6: [[
      see(() => ({ label: "A speed that falls in a straight line, from 4 at the start through zero at 2 seconds to minus 4", name: "metres a second", hi: .6, x: [0, 4], y: [-5, 5], xt: [[0], [2, "2 s"], [4, "4 s"]], yt: [[-4, "−4"], [0], [4]], lines: [level(0, 4), { f: t => 4 - 2 * t }] }),
        "A ball rolls up a ramp and comes back. This is its speed. Below zero means that it's coming back.", "When is the ball furthest up?", "at 2 seconds", "Until then it gains, after that it loses. The slope of its distance passes through zero.",
        ["at the start, when it's fastest", "It's fastest there. How far has it come?"], ["at 4 seconds, at the end", "The space above the line and the space below it are the same size. Where is the ball by then?"]),
      pick("A bath keeps getting fuller, but more and more slowly.", "What does the flow from the tap look like as a curve?", "it falls, but stays above zero", "The flow is the slope of the water in the bath. Smaller and smaller, and still a gain.",
        ["it goes below zero", "What would the water in the bath do then?"], ["it rises, but more and more slowly", "That's the bath. If the tap ran faster and faster, would the bath fill more slowly?"]),
      pick("The coffee's curve drops steeply at first, then less and less.", "What does its slope look like, drawn as a curve of its own?", "it starts well below zero and creeps up towards it", "Falling means below zero. The coffee loses less and less, so the slope gets closer and closer to zero.",
        ["it starts well above zero and sinks towards it", "The coffee is cooling. Is its slope above zero or below it?"], ["it's a level line below zero", "That would be a coffee that always loses the same. Does it?"]),
      pick("Along the bottom of a chart you put days, and up the side litres a day.", "What is the space under the line measured in?", "litres", "Litres a day × days. The days cancel, just as the seconds did for the car.",
        ["litres a day", "That's how tall a box is. What is tall × wide?"], ["days", "That's how wide a box is. What is tall × wide?"]),
      pick("A curve begins at a height of 2, and its slope is 3 everywhere.", "How high is it at 4?", "14", "Adding up a slope of 3 over 4 gives 12. Then the start: 2.",
        ["12", "That's how much it has climbed. Where did it begin?"], ["5", "2 + 3 is where it stands after one. How far along do you need to be?"])
    ], [
      explore("losses", "How fast the coffee cools, drawn over an hour. Add up its losses in slices.", "The sums are heading for 48.9. What is that?", "the degrees the coffee loses in the hour", "90 − 48.9 is 41.1°, where your small steps led in lesson 2. Two roads to the same number: predict step by step, or add up the losses.",
        ["how warm the coffee is after an hour", "It starts at 90 and you add up what it loses. What is left?"], ["how fast it's cooling after an hour", "Speed is how tall a box is. What does a box hold?"]),
      paper("The slope of 3t² is 6t. A cyclist rides at 6t metres a second, and was already 4 metres from the door.", "How far from the door are they after 3 seconds?", "Adding up 6t gives 3t². Put in 3 for t: 3 × 3 × 3. Then the start.", "31 metres", "27 ridden, and 4 to begin with.",
        ["27 metres", "That's how far they rode. Where did they begin?"], ["22 metres", "18 is their speed at 3 seconds. How far did they ride?"], ["58 metres", "54 is 3 seconds at their final speed. Did they ride that fast from the start?"]),
      pick("You throw a ball up. After t seconds it's 20t − 5t² metres high, and the slope of that is 20 − 10t.", "How high does it get?", "20 metres", "The slope is zero at 2 seconds. There the height is 40 − 20.",
        ["2 metres", "2 is when it's at the top. How high is it then?"], ["40 metres", "That's 20t at 2 seconds. What does 5t² take off?"]),
      pick("Water runs into a pond at a steady 8 litres a minute. It also leaks: 2 litres a minute at first, and every minute 2 more than the minute before, rising steadily.", "When is the pond fullest?", "after 3 minutes", "The leak is 2 + 2t. At 3 minutes it's 8, as much as runs in. The slope passes through zero.",
        ["at the start, when it gains most", "It gains most then. Does it keep gaining after that?"], ["after 4 minutes", "The leak is 10 by then. What is the pond doing?"]),
      pick("A train holds a perfectly steady speed for ten minutes. You add up its distance with boxes as tall as the speed at their start.", "How much do you miss with only one box?", "nothing", "A box believes that nothing changes while it lasts. This time it's right.",
        ["a little, boxes always miss something", "What did they miss with the car, and why? Does that happen here?"], ["about half", "That was for a speed that began at zero. How does this one begin?"])
    ], [
      explain("The coffee's rule tells you only one thing: how steep its curve is at each moment. You also know that it starts at 90°.", "How do you get from there to the whole curve?", "Start at 90. The rule says how steep it is there, so take a small step that way. Now there's a new gap, so a new slope, and another small step. I'm adding up slope × a bit of time, over and over. The smaller the steps, the closer I get to the real curve.",
        "You stand at 90° and know the slope. Where are you a moment later?"),
      pick("Somebody says: “My speed is dropping, so my distance is dropping too.”", "Where is the hole?", "the distance still grows, as long as the speed is above zero", "A falling slope only makes the climb gentler. The distance shrinks only once you turn back.",
        ["there is none", "You brake from 50 to 30. Are you getting closer to where you came from?"], ["the distance stands still when the speed drops", "At 30 km an hour, are you standing still?"]),
      pick("Three pairs of things you could measure in winter.", "In which pair is the first the slope of the second?", "snowfall in centimetres an hour, and the snow on the ground", "Add up the snowfall and you get the layer. Watch the layer grow and you have the snowfall. That's as long as nothing melts.",
        ["the temperature outside, and the snow on the ground", "Is degrees a “how fast” for centimetres of snow?"], ["the snow in the garden, and the snow on the roof", "Both say how much. Does one tell you how fast the other changes?"]),
      explain("A newspaper writes: “The growth of the debt is slowing.”", "There are two curves behind that sentence. Which are they, and what does each one do?", "One is the debt. The other is its slope: how much is added each year. The slope is falling but still above zero. So the debt keeps climbing, only less steeply.",
        "Which curve is “the debt”? And which one is “the growth of the debt”?"),
      pick("A car only ever speeds up. With boxes as tall as the speed at the start of each slice you get 90 metres, with the speed at the end of each slice 110.", "What do you know for certain?", "it went between 90 and 110 metres", "The first boxes all fit under the line, the second all stick out. Thinner slices squeeze the two together.",
        ["it went exactly 100 metres", "That's halfway. Must the speed have climbed in a straight line?"], ["one of the two is a mistake", "Both are honest sums. Which one is always a bit too small, and which too big?"])
    ]]
  };

  const months = [
    // ---------------- All of month 1 ----------------
    [[
      see(() => C.coffee({ label: "Two ways down from 90 to 41 degrees in an hour, one bending and one straight", minutes: 60, under: true, lines: [{ f: t => S.smooth(t) }, { pts: [[0, 90], [60, S.smooth(60)]], look: "thin" }], dots: [[0, 90], [60, S.smooth(60)]], tags: [[0, 90]] }),
        "Two ways to get from 90° to 41° in an hour.", "Which one can be a cup of coffee?", "the green one, which bends", "Its slope shrinks as the gap shrinks. The straight one loses as much at 45° as at 90°.",
        ["the thin one, which is straight", "How much does it lose in the first ten minutes, and in the last ten? What did the gap do?"], ["both, they begin and end the same", "The rule must hold at every moment in between. Does it for both?"]),
      pick("A cup follows T′ = −0.05 (T − 30), and it's at 30° right now.", "What happens next?", "nothing, it stays at 30°", "The gap is zero, so the change is zero.",
        ["it cools, there's a minus sign", "Put 30 in for T. What does the bracket become?"], ["it cools by 0.05° a minute", "0.05 times what?"]),
      pick("Three rules. Each one starts at y = 1.", "Which one draws a straight line?", "y′ = 3", "The slope is the same whatever y is. In the other two the slope looks at y, so it changes along with it.",
        ["y′ = 3y", "As y grows, what happens to 3y? Does the slope stay the same?"], ["y′ = −y", "As y shrinks, what happens to its slope?"]),
      pick("Something cools like T = 5 + 60 e<sup>−0.1t</sup>.", "Where does it end up?", "at 5°", "The part with e shrinks to nothing, and the 5 stays. It might be standing in a fridge.",
        ["at 65°", "That's what you get for t = 0. What happens to e<sup>−0.1t</sup> after a very long time?"], ["at 0°", "One part does go to zero. What is left?"]),
      pick("A cup is 40° above the room, and at this moment it's cooling by 2° a minute.", "What is its k, the share a minute?", "0.05", "2 out of 40. One look at the gap and one at the slope, and you know the cup.",
        ["0.02", "That would be 2%. How much is 2% of 40?"], ["80", "That's 40 × 2. The slope is k × the gap. So what is k?"]),
      pick("Somebody has added up T′ over an hour, sliver by sliver, for a cup of coffee. It comes to −48.9.", "What does that tell you?", "the coffee is 48.9° cooler than an hour ago", "Adding up a slope gives the change. To know how warm it is, you'd also need the start.",
        ["the coffee is at −48.9°", "What do you get when you add up slopes: where it is, or how much it has changed?"], ["it's cooling by 48.9° a minute", "That would be a slope. What is a sum of slopes × slivers of time?"])
    ], [
      explore("rooms", "The same coffee, from 90° and with k = 0.02, in four different rooms.", "Make the room 10° warmer. How much warmer is the coffee after 50 minutes?", "a bit more than 6°", "In the end it will be the full 10. After 50 minutes only 0.63 of the way there, because 0.37 of the start is still in it.",
        ["10°", "Compare two rows. Is the difference as large as that between the rooms?"], ["not at all, the start is the same", "Read the last column. Do the rooms make a difference?"]),
      paper("Soup starts at 80° in a 20° room, and k is 0.02 a minute. You like it at 42°. You may use that e<sup>−1</sup> is about 0.37.", "How long do you wait?", "Look at the gaps: 60 at the start, 22 when it's right. What share of 60 is 22? Now find the t that makes e<sup>−0.02t</sup> that number.", "50 minutes", "22 ÷ 60 is about 0.37, which is e<sup>−1</sup>. So 0.02t is 1.",
        ["about 32 minutes", "That's 38° at 1.2° a minute, the loss at the very start. Does it keep losing that much?"], ["100 minutes", "Then 0.02t is 2, and e<sup>−2</sup> is about 0.14. How much of the gap should be left?"], ["19 minutes", "That takes off 2° every minute. 2% of what, though?"]),
      paper("G′ = −0.02 G, and G starts at 50. Work out G after 10 minutes twice: in one single step, then with the solution. You may use that e<sup>−0.2</sup> is about 0.82.", "Which two numbers do you get?", "At the start the slope is −0.02 × 50. For the step, keep that up for ten minutes. The solution is 50 e<sup>−0.02t</sup>.", "40 and 41", "The step takes off 1 a minute for ten minutes. The real G lets up a little on the way.",
        ["40 both times", "The step is right. What is 50 × 0.82?"], ["40 and 39", "A step doesn't see that the loss is shrinking. So does it take off too much, or too little?"], ["49 and 41", "The slope is −1 a minute. For how many minutes does the step keep it up?"]),
      pick("You have 1,000 kronor. They grow by 2% a year, all the time, and you take out 20 kronor a year, spread evenly. So y′ = 0.02y − 20.", "What happens to your 1,000?", "it stays 1,000", "0.02 × 1,000 is 20: as much comes in as goes out. The same standstill as coffee in a room at its own temperature.",
        ["it grows, because of the interest", "How much interest is there in a year? And how much do you take out?"], ["it shrinks, because you take money out", "What does y′ come to when y is 1,000?"]),
      pick("Somebody claims that y = t² obeys the rule y′ = 2y ÷ t, for any t above 0. You know that the slope of t² is 2t.", "Is that true?", "yes, both sides come to 2t", "2 × t² ÷ t is 2t. That's how you check a solution: put it in, and see whether both sides agree.",
        ["no, the right-hand side isn't 2t", "Put t² where the y is. What is 2 × t² ÷ t?"], ["only at one moment", "Try t = 1, then t = 3. Do both sides agree each time?"]),
      pick("A body halves the amount of a painkiller every 4 hours. You take 400 mg.", "How much is left after 12 hours?", "50 mg", "Three halvings: 200, 100, 50.",
        ["none", "That would be 200 mg every 4 hours. Does it still clear 200 when only 200 is left?"], ["about 133 mg", "That's 400 ÷ 3. What happens every 4 hours?"])
    ], [
      explain("Somebody at dinner asks what a differential equation is.", "Explain it with an example that isn't coffee, money or medicine.", "A rule that says how fast something changes, from how it is right now. Say, a tyre with a tiny hole: the harder it is, the faster it leaks. If I know the rule and how hard it is now, I know how it will go on.",
        "Find something where what's there decides how fast it changes."),
      pick("Somebody says: “If I know the rule, I know what will happen.”", "What do they still need?", "where it starts", "One rule allows a whole family of curves. The start picks out one of them.",
        ["nothing", "Iced tea and hot coffee obey the same rule in the same room. Do they do the same?"], ["how long it will go on", "You can ask about any moment you like. What do you need to know before you can answer?"]),
      pick("You put a pan of water at 20° on a small flame, in a 20° room. The flame adds the same heat every minute. The pan loses heat to the room, more the hotter it gets. Say that it never gets near boiling.", "How does it go on?", "it warms more and more slowly, and settles where the loss is as big as the flame", "There the slope is zero. Not at 20 any more, but at a new resting place that the flame has pushed up.",
        ["it gets hotter for ever, at the same pace", "The hotter the pan, the more it loses. What happens to what's left over from the flame?"], ["it goes back to 20°, like the coffee", "At 20° it loses nothing to the room, and the flame still burns. Can it stay there?"]),
      explain("Coffee cools, savings grow, a painkiller fades. They have nothing to do with each other.", "Why does the number e turn up in all three?", "Each of them changes by a share of itself, all the time: the gap, the money, what's left in the body. Whatever does that has a slope that is some number times its own height. And a curve like that is always built from e.",
        "What decides how fast each one changes? What is the same in all three?"),
      pick("Two cups of the same kind stand in the same 20° room, one at 90° and one at 60°.", "By the rule, is there a moment when both are equally warm?", "no, the first is always a little warmer", "Its gap was 70 against 40, and both lose the same share. So it stays 1.75 times as big, even once no thermometer can show it.",
        ["yes, the hotter one cools faster, so it catches up", "It loses faster because its gap is bigger. What happens to that head start as the gap gets smaller?"], ["yes, when they reach 20°", "Does a gap that keeps losing 2% of itself ever become exactly zero?"]),
      explain("A cup starts at 90° in a 20° room, and at every moment it cools at 2% of its gap a minute. It's 47.3° after 47 minutes, and nobody measured it.", "Tell the whole story of the month: how do you know?", "Heat goes both ways, so only the gap counts. That gives a rule for how fast the coffee changes right now. I could follow it in small steps, and the smaller they are, the closer I get to one curve. But the gap changes by a share of itself, and I know the curve that does that: it's made of e. So T = 20 + 70 e<sup>−0.02t</sup>, and I only have to put in 47.",
        "Begin with why the gap decides. Then: a rule for right now, small steps, and the curve that is its own slope.")
    ]]
  ];

  return { lessons, upTo, months };
})();
if (typeof module !== "undefined") module.exports = Month1Quizzes;
