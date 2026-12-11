// Inglês das VOZES dos moradores: espelho exato de BASE_VOICE / VEN_VOICE / MOON_VOICE / MED_VOICE, HIT_VOICE, HIT_TINY e
// NARRATOR (data.js). Mesmas chaves, mesma ordem, listas com o mesmo número de itens, funções com a mesma assinatura: o motor
// (logic.js) escolhe pelo índice no português e usa o item de mesmo índice aqui.
//
// Adaptação criativa (não tradução literal): a mesma personalidade de cada temperamento, em inglês natural dos EUA.
//  · Modelos (p, r): p = a pista em inglês ("a blue roof and a flamingo", às vezes com ", on the East Side" no fim);
//    r = { a 'the house', A 'The house', n 'house', da/na = a }. A INFORMAÇÃO é sempre `${r.a} with ${p}` (ou `${r.A} with ${p}`
//    no começo da frase), sem tirar nem pôr nada; as preposições (for/at) ficam fora dela, no texto em volta.
//  · Sem {o}: o inglês não marca gênero de quem fala.
//  · Veículo: só a palavra "van" (o motor troca pela do bairro/serviço: bike, scooter, truck, sled, carriage…). Em Veneza
//    a voz já diz "boat", como o português diz "lancha".
//  · A encomenda é "package" (o motor troca por "letter"/"milk" nos serviços com carta/leite); no burgo, "parcel" (como o
//    português usa "embrulho" lá).
//  · Frases que as trocas de CARGO_SWAP_EN (talkMisc.js) podem mirar (equivalentes das portuguesas):
//      "I didn't order anything." (início da fala) · "I don't remember ordering this" · "I forgot I even ordered that!" ·
//      "Didn't order it. Don't know who did." · "the label" · "In one piece" · "I'd have opened it" · "Can't wait to open it" ·
//      "I'm not opening it to check".
//  · HIT (w): w = { casa: 'my house' | 'the building' | 'the bakery'…, no: 'on my roof' | 'on the roof', tel: 'my roof' |
//    'the roof', o: 'the roof' | 'the slab' }. A última de cada lista continua sendo a mais curta.
//  · Nunca citam cor nem posição (só a informação cita).

/** Voz padrão (inglês do dia a dia). */
const BASE_VOICE_EN = {
  direto: {
    hint: [(p, r) => `Not mine. Try ${r.a} with ${p}.`, (p, r) => `Not here. Must be ${r.a} with ${p}.`, (p, r) => `Not mine. Check ${r.a} with ${p}.`, (p, r) => `Try ${r.a} with ${p}.`],
    late: [(p, r) => `Actually, try ${r.a} with ${p}.`, (p, r) => `Now I remember: ${r.a} with ${p}.`],
    rep2: [(p, r) => `Told you: ${r.a} with ${p}.`, (p, r) => `Like I said, not mine. ${r.A} with ${p}.`],
    rep3: [(p, r) => `Third time. Same answer: ${r.a} with ${p}.`, (p, r) => `That's three times: ${r.a} with ${p}.`],
    repN: [(p, r) => `Same answer: ${r.a} with ${p}.`, (p, r) => `No change. ${r.A} with ${p}.`],
    nohint: ['Not mine. No idea whose.', 'Not mine. Better stick to the clue you have.'],
    nohint2: ['Not mine, I repeat.', 'Told you: not mine.'],
    nohintN: ['Still not mine.', 'Not mine. Use the clue.'],
    ok: ['Thanks.', 'Got it, thanks.'],
    okAgain: ['This time it\'s mine.', 'Yep, that\'s mine.'],
    again: ['You again. Another package?', 'Back? Another delivery?'],
  },
  distraido: {
    hint: [(p, r) => `For me? I don't think so… Must be ${r.a} with ${p}.`, (p, r) => `Hmm, I don't remember ordering this. Try ${r.a} with ${p}?`, (p, r) => `Not mine… I think. Maybe it's ${r.a} with ${p}.`, (p, r) => `Hmm… ${r.a} with ${p}, maybe?`],
    late: [(p, r) => `Oh, now I remember! Try ${r.a} with ${p}.`, (p, r) => `Wait, I remember! Might be ${r.a} with ${p}.`],
    rep2: [(p, r) => `Huh, have we met? Oh, right: it was ${r.a} with ${p}.`, (p, r) => `Did I already tell you? Oh, yes: ${r.a} with ${p}.`],
    rep3: [(p, r) => `I swear we've met. It was ${r.a} with ${p}, right?`, (p, r) => `Twice already? Some memory I've got. It was ${r.a} with ${p}.`],
    repN: [(p, r) => `I forget everything, but not this: ${r.a} with ${p}.`, (p, r) => `Oh, hi again! It was… ${r.a} with ${p}. Yep.`],
    nohint: ['Whose is it? I have no idea.', 'Hmm… no idea whose this is, sorry.'],
    nohint2: ['Didn\'t you ask already? Still no idea, sorry.', 'Oh, hi! No idea whose it is, sorry.'],
    nohintN: ['Still no idea, sorry.', 'Hmm… still don\'t know, sorry.'],
    ok: ['I forgot I even ordered that!', 'It totally slipped my mind.'],
    okAgain: ['Oh, you! And this one\'s mine.', 'Huh, you again? And it\'s mine!'],
    again: ['Oh, hi! We\'ve met today, right?', 'Oh, you! Forgot your name, but not the van.'],
  },
  falante: {
    hint: [(p, r) => `Not mine, but I bet it's for ${r.a} with ${p}.`, (p, r) => `Not mine. If I were you, I'd try ${r.a} with ${p}.`, (p, r) => `Not mine! Ask at ${r.a} with ${p}, they always get stuff.`, (p, r) => `Bet it's ${r.a} with ${p}!`],
    late: [(p, r) => `Been thinking: I'd say ${r.a} with ${p}.`, (p, r) => `Oh, I remembered: I bet it's ${r.a} with ${p}.`],
    rep2: [(p, r) => `Double-checking? I'd say ${r.a} with ${p}.`, (p, r) => `I said ${r.a} with ${p}, remember?`],
    rep3: [(p, r) => `Third visit! I like you, but it's ${r.a} with ${p}.`, (p, r) => `Three visits! Next time, stay for lunch. It's ${r.a} with ${p}.`],
    repN: [(p, r) => `One more visit and I'm making coffee. It's ${r.a} with ${p}.`, (p, r) => `We're old friends by now. But it's ${r.a} with ${p}.`],
    nohint: ['Not mine, and I know everybody around here! This one, no idea.', 'Not mine, and I can\'t say whose. Better follow the clue.'],
    nohint2: ['Here to chat? That package isn\'t mine, okay?', 'Great to see you! But whose package? No idea.'],
    nohintN: ['Love the company, but I swear I don\'t know.', 'Visit anytime! But I don\'t know whose it is.'],
    ok: ['I nearly called to complain!', 'I told everyone it was coming today!'],
    okAgain: ['You again, and this one\'s mine! What a treat.', 'What do you know, it\'s mine!'],
    again: ['Oh, you again! I was dying for a chat.', 'You again! What a busy day it\'s been.'],
  },
  brincalhao: {
    hint: [(p, r) => `If it were mine, I'd have opened it. Try ${r.a} with ${p}.`, (p, r) => `Too bad, I love surprises. Must be ${r.a} with ${p}.`, (p, r) => `Not mine, sadly. Try your luck at ${r.a} with ${p}.`, (p, r) => `Try your luck at ${r.a} with ${p}.`],
    late: [(p, r) => `Wait, it came to me: ${r.a} with ${p}.`, (p, r) => `Big brain moment: ${r.a} with ${p}.`],
    rep2: [(p, r) => `Here to see if I caved? It's ${r.a} with ${p}.`, (p, r) => `There you are! Same tip: ${r.a} with ${p}.`],
    rep3: [(p, r) => `Third try! Persistence pays, but it's ${r.a} with ${p}.`, (p, r) => `Third time! A fourth visit wins a prize. It's ${r.a} with ${p}.`],
    repN: [(p, r) => `At this rate, the package is mine. It's ${r.a} with ${p}.`, (p, r) => `I'd know that doorbell ring anywhere. It's ${r.a} with ${p}.`],
    nohint: ['Not mine, or anyone\'s I know of.', 'Not mine. If you solve the mystery, tell me.'],
    nohint2: ['Not mine, I checked twice!', 'Not mine, I swear on my beach chair.'],
    nohintN: ['Still not mine, but I\'m enjoying the visit.', 'I\'m starting to wish it were mine.'],
    ok: ['Signing in my best handwriting.', 'Can\'t wait to open it!'],
    okAgain: ['Ha! This one\'s mine!', 'Finally, one that\'s mine!'],
    again: ['Look who\'s back! Must be visiting day.', 'You again! Brought me another surprise?'],
  },
  ocupado: {
    hint: [(p, r) => `Not mine. Look for ${r.a} with ${p}.`, (p, r) => `Real quick: not mine. Try ${r.a} with ${p}.`, (p, r) => `Nope, not mine. Must be ${r.a} with ${p}.`, (p, r) => `Look for ${r.a} with ${p}.`],
    late: [(p, r) => `Excuse me, but now I know: ${r.a} with ${p}.`, (p, r) => `Just remembered, quick: ${r.a} with ${p}.`],
    rep2: [(p, r) => `Look, I gotta get back in: it's ${r.a} with ${p}.`, (p, r) => `Sorry, already told you: ${r.a} with ${p}.`],
    rep3: [(p, r) => `Third time, and I'm mid-everything. ${r.A} with ${p}.`, (p, r) => `Third time! Real quick: ${r.a} with ${p}.`],
    repN: [(p, r) => `Real quick: ${r.a} with ${p}.`, (p, r) => `No time, no time: ${r.a} with ${p}.`],
    nohint: ['Not mine, no idea whose. Sorry, I\'m swamped.', 'Not mine. Don\'t know whose, and I\'ve got to run.'],
    nohint2: ['Not mine, I said. I\'m in the middle of something.', 'Not mine. Excuse me, I\'m busy.'],
    nohintN: ['Still not mine! Excuse me.', 'Not mine! I\'m swamped here.'],
    ok: ['Thanks, gotta run!', 'Thanks! Back to work for me.'],
    okAgain: ['Mine this time! Where do I sign?', 'That one\'s mine! Just leave it.'],
    again: ['You again? Make it quick, please.', 'Again? I\'m kind of busy here.'],
  },
  desconfiado: {
    hint: [(p, r) => `I didn't order anything. Must be ${r.a} with ${p}.`, (p, r) => `Hmm. Not mine. Ask at ${r.a} with ${p}.`, (p, r) => `Who sent this? Not mine. Try ${r.a} with ${p}.`, (p, r) => `Hmm. Ask at ${r.a} with ${p}.`],
    late: [(p, r) => `Hmm… who's always ordering things? ${r.A} with ${p}.`, (p, r) => `Actually… I bet it's ${r.a} with ${p}.`],
    rep2: [(p, r) => `You, here? I still say it's ${r.a} with ${p}.`, (p, r) => `Hmm. Like I said: ${r.a} with ${p}.`],
    rep3: [(p, r) => `Same door, three times… I said: ${r.a} with ${p}.`, (p, r) => `Third time… I still think it's ${r.a} with ${p}.`],
    repN: [(p, r) => `Eyes on that package. It's for ${r.a} with ${p}.`, (p, r) => `Ask all you want: it's ${r.a} with ${p}.`],
    nohint: ['Not mine, and I\'m not opening it to check.', 'Didn\'t order it. Don\'t know who did.'],
    nohint2: ['Hmm. I said it\'s not mine.', 'I told you, not mine.'],
    nohintN: ['Still not mine. Go ahead, check the address.', 'Not mine. Period.'],
    ok: ['Checked the label: it\'s really mine. Thanks.', 'In one piece, for once. Thanks.'],
    okAgain: ['Hmm. This time the label matches.', 'This time, the name checks out.'],
    again: ['You again? What is it this time?', 'You again? Hmm.'],
  },
};

/** Veneza: inglês claro, com UMA expressão italiana por temperamento (como o português faz). */
const VEN_VOICE_EN = {
  direto: {
    hint: [(p, r) => `Allora: not mine. Try ${r.a} with ${p}.`, (p, r) => `Not mine. Must be ${r.a} with ${p}.`, (p, r) => `Wrong door. Ask at ${r.a} with ${p}.`],
    rep3: [(p, r) => `Third time. ${r.A} with ${p}. Basta.`],
    ok: ['Thanks.', 'Got it, thanks.'],
  },
  distraido: {
    hint: [(p, r) => `Boh… for me? Don't think so. Must be ${r.a} with ${p}.`, (p, r) => `Hmm, I don't recall ordering. Try ${r.a} with ${p}?`],
    late: [(p, r) => `Ah, ecco, I remember! Try ${r.a} with ${p}.`],
    nohint: ['Boh, no idea whose it is.', 'Hmm… no idea whose it is, sorry.'],
    again: ['Oh, hi! We\'ve met today, right?', 'Oh, you! Forgot your name, but not the boat.'],
  },
  falante: {
    hint: [(p, r) => `Mamma mia, not mine! But I bet on ${r.a} with ${p}.`, (p, r) => `Senti, not mine. If I were you, I'd try ${r.a} with ${p}.`, (p, r) => `Not mine! Ask at ${r.a} with ${p}, they get all sorts.`],
    rep3: [(p, r) => `Third visit! Coffee's on me. But it's ${r.a} with ${p}.`],
    repN: [(p, r) => `Next time, espresso's on me. It's ${r.a} with ${p}.`],
    nohint: ['Not mine, and I know everybody around here!', 'Not mine, and I can\'t say whose. Che peccato!'],
    ok: ['I nearly called the post office!', 'I told everyone it was coming today!'],
    again: ['Oh, you again! I have so much news to tell you.'],
  },
  brincalhao: {
    hint: [(p, r) => `Magari! I wish it were mine. Try ${r.a} with ${p}.`, (p, r) => `If it were mine, I'd have opened it. Must be ${r.a} with ${p}.`, (p, r) => `Not mine, sadly. Try your luck at ${r.a} with ${p}.`],
    rep3: [(p, r) => `Third try! Bravo for persistence, but it's ${r.a} with ${p}.`],
    ok: ['Can\'t wait to open it!', 'This calls for a toast!'],
  },
  ocupado: {
    hint: [(p, r) => `Scusi, I'm in a hurry: not mine. Try ${r.a} with ${p}.`, (p, r) => `Not mine. Look for ${r.a} with ${p}.`, (p, r) => `Real quick: must be ${r.a} with ${p}.`],
    repN: [(p, r) => `Presto, presto: ${r.a} with ${p}.`, (p, r) => `No time: ${r.a} with ${p}.`],
    ok: ['Grazie mille, and excuse me!', 'Thanks! Back to work for me.'],
    again: ['You again? Quickly, per favore.'],
  },
  desconfiado: {
    hint: [(p, r) => `I didn't order anything. Must be ${r.a} with ${p}.`, (p, r) => `Hmm. Not mine. Ask at ${r.a} with ${p}.`, (p, r) => `Ma… who sent this? Not mine. Try ${r.a} with ${p}.`],
    ok: ['Checked the label: it\'s mine.', 'And bone dry, too. Thanks.'],
  },
};

/** Lua: ETs simpáticos; humor do lugar (radar, escotilha, gravidade, terráqueos). */
const MOON_VOICE_EN = {
  direto: {
    hint: [(p, r) => `Negative, not mine. Try ${r.a} with ${p}.`, (p, r) => `Not here. It must be ${r.a} with ${p}.`, (p, r) => `Not mine. Look for ${r.a} with ${p}.`],
    late: [(p, r) => `Recalculated: ${r.a} with ${p}.`],
    rep2: [(p, r) => `Transmitted: ${r.a} with ${p}.`, (p, r) => `Repeating message: ${r.a} with ${p}.`],
    rep3: [(p, r) => `Third transmission. ${r.A} with ${p}.`],
    repN: [(p, r) => `Same answer, Earthling: ${r.a} with ${p}.`],
    nohint: ['Negative. Owner unknown.', 'Not mine. Follow the clue you have.'],
    nohint2: ['Repeat: negative.'],
    nohintN: ['Still negative, Earthling.'],
    ok: ['Received. Thanks.', 'Confirmed. Thanks.'],
    okAgain: ['This time: positive.'],
    again: ['You again. Another Earth package?'],
  },
  distraido: {
    hint: [(p, r) => `Beep? For me? Don't think so… Must be ${r.a} with ${p}.`, (p, r) => `Hmm, my radar has no record. Try ${r.a} with ${p}?`, (p, r) => `Beep… ${r.a} with ${p}, maybe?`],
    late: [(p, r) => `Ah! My radar woke up: try ${r.a} with ${p}.`],
    rep2: [(p, r) => `Been here before? Ah, yes: it was ${r.a} with ${p}.`],
    rep3: [(p, r) => `By all the moons, we've met. It was ${r.a} with ${p}.`],
    repN: [(p, r) => `My memory floats, but it was ${r.a} with ${p}.`],
    nohint: ['Beep… no idea whose it is.', 'Whose? Not even my radar knows.'],
    ok: ['I forgot I even ordered that!', 'It totally slipped my mind. Beep!'],
    again: ['Oh, hi! Have we met in this orbit?'],
  },
  falante: {
    hint: [(p, r) => `Not mine! But I bet on ${r.a} with ${p}.`, (p, r) => `Not mine. If I were you, I'd try ${r.a} with ${p}.`, (p, r) => `Not mine! Ask at ${r.a} with ${p}, they get all sorts.`],
    rep2: [(p, r) => `Double-checking? I bet on ${r.a} with ${p}.`],
    rep3: [(p, r) => `Third visit! Comet juice is on me. But it's ${r.a} with ${p}.`],
    repN: [(p, r) => `Almost a colonist now! But it's ${r.a} with ${p}.`],
    nohint: ['Not mine, and I know the whole colony!', 'Not mine. Whose? Not even my radar knows.'],
    nohint2: ['Here to chat? I love Earthlings, but it\'s not mine.'],
    ok: ['I told the colony it was coming today!', 'Wait till the village hears!'],
    again: ['Earthling! Back for a chat?'],
  },
  brincalhao: {
    hint: [(p, r) => `If it were mine, I'd have opened it. Try ${r.a} with ${p}.`, (p, r) => `Shame, I love Earth surprises. Must be ${r.a} with ${p}.`, (p, r) => `Not mine. Try your luck at ${r.a} with ${p}.`],
    late: [(p, r) => `It came to me: ${r.a} with ${p}.`],
    rep3: [(p, r) => `Low gravity, high persistence! But it's ${r.a} with ${p}.`],
    repN: [(p, r) => `This package is starting to orbit me. It's ${r.a} with ${p}.`],
    nohint: ['Not mine, or any alien\'s I know.', 'Not mine. If you find out whose, beam it over.'],
    nohint2: ['Not mine, I checked with radar!'],
    ok: ['Opening it before touchdown!', 'Beep-beep of joy!'],
    again: ['Look who\'s back! Interplanetary visiting day.'],
  },
  ocupado: {
    hint: [(p, r) => `Not mine. Look for ${r.a} with ${p}.`, (p, r) => `Quick, I'm mid-countdown: try ${r.a} with ${p}.`, (p, r) => `Not mine. Has to be ${r.a} with ${p}.`],
    rep3: [(p, r) => `Third time, and my module's half-built! ${r.A} with ${p}.`],
    repN: [(p, r) => `${r.A} with ${p}. Over.`],
    nohint: ['Not mine, no idea whose. I\'m mid-countdown.', 'Not mine. Excuse me, I left a hatch open.'],
    nohint2: ['Transmitted: not mine.'],
    nohintN: ['Still not mine! Over.'],
    ok: ['Thanks, now excuse me!', 'Received! Back to work.'],
  },
  desconfiado: {
    hint: [(p, r) => `My radar doesn't recognize this. Must be ${r.a} with ${p}.`, (p, r) => `Hmm. Not mine. Ask at ${r.a} with ${p}.`, (p, r) => `Who sent this from Earth? Not mine. Try ${r.a} with ${p}.`],
    rep3: [(p, r) => `Same hatch, three times… I said: ${r.a} with ${p}.`],
    repN: [(p, r) => `Monitoring that package. It's for ${r.a} with ${p}.`],
    nohint: ['Not mine, and I\'m not opening it to check.', 'No Earth orders here.'],
    nohintN: ['Still not mine. Check the coordinates.'],
    ok: ['Scanned the label: it\'s mine.', 'And not one dent. Thanks.'],
  },
};

/** Burgo medieval: inglês simples e levemente antigo (parcel, seal, fair, tavern), sem rebuscar a dica. */
const MED_VOICE_EN = {
  direto: {
    hint: [(p, r) => `Not mine. Seek ${r.a} with ${p}.`, (p, r) => `Not here. It must be ${r.a} with ${p}.`, (p, r) => `This is not mine. Try ${r.a} with ${p}.`],
    late: [(p, r) => `On reflection: try ${r.a} with ${p}.`],
    nohint: ['Not mine, and I know not whose.', 'Not mine. Follow the clue in your hands.'],
    ok: ['Many thanks.', 'My thanks. Well done.'],
    okAgain: ['Now that is mine.'],
    again: ['Back, with another parcel?'],
  },
  distraido: {
    hint: [(p, r) => `For me? I think not… It must be ${r.a} with ${p}.`, (p, r) => `Hmm, I recall no such order. Try ${r.a} with ${p}?`],
    late: [(p, r) => `Ah, now I recall! Try ${r.a} with ${p}.`],
    rep2: [(p, r) => `Here before? Ah, yes: it was ${r.a} with ${p}.`],
    rep3: [(p, r) => `We met today, surely. It was ${r.a} with ${p}, no?`],
    repN: [(p, r) => `I forget all else, but this I kept: ${r.a} with ${p}.`],
    nohint: ['Whose is it? I know not.', 'Hmm… I know not whose, forgive me.'],
    nohint2: ['Asked me already, no? I know not, pardon.'],
    nohintN: ['Still I know not, pardon.'],
    ok: ['I forgot I\'d even ordered it!', 'It had slipped my mind entirely.'],
    okAgain: ['Ah, you! And this one is mine.'],
    again: ['Good morrow! We met today, did we not?'],
  },
  falante: {
    hint: [(p, r) => `Not mine; I'd wager on ${r.a} with ${p}.`, (p, r) => `Not mine. In your place, I'd try ${r.a} with ${p}.`, (p, r) => `Not mine! Ask at ${r.a} with ${p}; they get all sorts.`],
    rep3: [(p, r) => `Third visit! A tankard's on me. But it's ${r.a} with ${p}.`],
    repN: [(p, r) => `Once more, and my bread is yours. It's ${r.a} with ${p}.`],
    nohint: ['Not mine, and I know every soul in town!', 'Not mine, and whose, I cannot say.'],
    nohint2: ['Here to chat? I said the parcel\'s not mine.'],
    ok: ['I told the whole town it would arrive today!', 'I\'ll show it at the fair!'],
    okAgain: ['You again, and this one is mine!'],
    again: ['Ah, you again! I\'ve news from the fair.'],
  },
  brincalhao: {
    hint: [(p, r) => `Were it mine, I'd have opened it. Try ${r.a} with ${p}.`, (p, r) => `Pity, I adore surprises. It must be ${r.a} with ${p}.`, (p, r) => `Not mine. Try your luck at ${r.a} with ${p}.`],
    rep2: [(p, r) => `Hoping I'd relent? It's ${r.a} with ${p}.`],
    rep3: [(p, r) => `Third attempt! Such persistence. But it's ${r.a} with ${p}.`],
    repN: [(p, r) => `At this rate, the parcel is mine. It's ${r.a} with ${p}.`],
    nohint: ['Not mine, nor anyone\'s I know.', 'Not mine. If you learn whose, do tell.'],
    nohint2: ['Not mine, I checked twice!', 'Not mine, I swear by the smith\'s beard.'],
    nohintN: ['Still not mine, but the company is good.'],
    ok: ['I\'ll open it this instant!', 'That\'s worth a tavern feast!'],
    okAgain: ['This time, the right door!'],
    again: ['Look who returns! Visiting day.'],
  },
  ocupado: {
    hint: [(p, r) => `Not mine. Seek ${r.a} with ${p}.`, (p, r) => `In haste: not mine. Try ${r.a} with ${p}.`, (p, r) => `Not mine. It must be ${r.a} with ${p}.`],
    rep2: [(p, r) => `Again? I must get back to work: it's ${r.a} with ${p}.`],
    repN: [(p, r) => `Pardon me: it's ${r.a} with ${p}.`],
    nohint: ['Not mine, and I know not whose. Pardon, I\'m in haste.', 'Not mine. Pardon me, work awaits.'],
    late: [(p, r) => `Pardon me, but now I know: ${r.a} with ${p}.`],
    nohint2: ['Not mine, as I said. I\'m in the midst of a task.'],
    nohintN: ['Still not mine! Pardon me.'],
    ok: ['My thanks, and good day!', 'Good! Back to work I go.'],
    okAgain: ['At last! Leave it right here.'],
    again: ['You again? Quickly, if you please.'],
  },
  desconfiado: {
    hint: [(p, r) => `I ordered nothing. This must be for ${r.a} with ${p}.`, (p, r) => `Hmm. Not mine. Ask at ${r.a} with ${p}.`, (p, r) => `Who sent this? Not mine. Try ${r.a} with ${p}.`],
    late: [(p, r) => `Hmm… who's forever ordering things? ${r.A} with ${p}.`],
    rep3: [(p, r) => `Thrice at the same door… I said: ${r.a} with ${p}.`],
    repN: [(p, r) => `I've my eye on that parcel. It's for ${r.a} with ${p}.`],
    nohint: ['Not mine, and I\'ll not open it to see whose.', 'I ordered nothing, and know not who did.'],
    nohintN: ['Still not mine. Check the address.'],
    ok: ['Seal checked: mine indeed.', 'Not a scratch upon it, even. My thanks.'],
    okAgain: ['Hmm. This time the seal matches.'],
    again: ['You again? What do you bear now?'],
  },
};

export const VOICE_EN = { base: BASE_VOICE_EN, ven: VEN_VOICE_EN, moon: MOON_VOICE_EN, med: MED_VOICE_EN };

/** Reação à DICA (a seta caiu na casa de quem atende). A última de cada lista é a mais curta. */
export const HIT_EN = {
  base: {
    direto: [w => `An arrow landed ${w.no} just now.`, () => 'Saw the arrow up there. We\'ll talk later.', w => `Who pays for ${w.o}?`],
    distraido: [() => 'I heard a crash up top… Did something fall?', () => 'Was that a big bang just now? I thought it was thunder.', () => 'Was that thunder?'],
    falante: [w => `See the arrow ${w.no}? I told the whole street!`, () => 'That arrow! Nearly fell off my chair!', () => 'See the arrow?!'],
    brincalhao: [() => 'You know the doorbell works, right?', () => 'Next time, you can just ring the bell.', () => 'Nice entrance, huh?'],
    ocupado: [() => 'Haven\'t even had a look at the damage yet.', () => 'Now I\'ve got a hole to fix. What a day!', () => 'Another thing to fix.'],
    desconfiado: [w => `Was it you who hit ${w.casa} just now?`, () => 'Is that arrow up there your doing?', () => 'Was that arrow yours?'],
  },
  ven: {
    direto: [w => `An arrow fell ${w.no}. Che disastro.`, w => `Who pays for ${w.o}?`],
    distraido: [() => 'What was that racket up top?', () => 'Was that thunder?'],
    falante: [w => `Santo cielo! See the arrow ${w.no}?`, () => 'See the arrow?!'],
    brincalhao: [() => 'A doorbell would do, eh!', () => 'Nice entrance, huh?'],
    ocupado: [() => 'Haven\'t even seen the damage yet, mannaggia.', () => 'Another thing to fix.'],
    desconfiado: [w => `Was it you who hit ${w.casa} just now?`, () => 'Was that arrow yours?'],
  },
  moon: {
    direto: [() => 'Impact on my module roof. Logged.', () => 'Roof hit. Logged.'],
    distraido: [() => 'I thought a meteorite hit up here.', () => 'Was that a meteorite?'],
    falante: [() => 'An Earth arrow in my module! Nobody will believe it.', () => 'See the hit on my roof?!'],
    brincalhao: [() => 'Don\'t Earthlings use doorbells?', () => 'What an orbital entrance!'],
    ocupado: [() => 'Now I have a hole in my roof to seal.', () => 'Another hole to seal.'],
    desconfiado: [() => 'My radar logged an impact. Was it you?', () => 'Was that impact you?'],
  },
  med: {
    direto: [w => `An arrow pierced ${w.tel}.`, () => 'Who pays for the roof?'],
    distraido: [() => 'I heard a crash… something on the roof?', () => 'Was that thunder?'],
    falante: [w => `A giant arrow ${w.no}! None will believe it.`, () => 'See the arrow up top?!'],
    brincalhao: [() => 'Would knocking not be easier?', () => 'Fine aim, that!'],
    ocupado: [() => 'Now I have a roof to mend.', () => 'More mending for me.'],
    desconfiado: [w => `Was that arrow ${w.no} your doing?`, () => 'The arrow, your work?'],
  },
};

/** Último recurso do comentário da DICA (tela estreita, pista longa): uma fala bem curta por temperamento e voz. */
export const HIT_TINY_EN = {
  base: { direto: 'Arrow. Noted.', distraido: 'Thunder?', falante: 'That arrow?!', brincalhao: 'Some entrance!', ocupado: 'What a mess!', desconfiado: 'Your arrow?' },
  ven: { direto: 'Che disastro!', distraido: 'Thunder?', falante: 'That arrow?!', brincalhao: 'Some entrance!', ocupado: 'What a mess!', desconfiado: 'Your arrow?' },
  moon: { direto: 'Roof hit.', distraido: 'Meteorite?', falante: 'That impact?!', brincalhao: 'Touchdown!', ocupado: 'Another hole.', desconfiado: 'Your impact?' },
  med: { direto: 'Some arrow!', distraido: 'Thunder?', falante: 'That arrow?!', brincalhao: 'Fine aim!', ocupado: 'What a mess!', desconfiado: 'Your arrow?' },
};

/** Narrador (a casa onde ninguém larga o jornal): sempre entre parênteses, pensamentos de quem entrega. */
export const NARRATOR_EN = {
  success: [
    '(He never looked up from the paper. But the address checks out: the package was his!)',
    '(Not a word, not a glance… just the creak of the chair. At least this time, it was the right house.)',
  ],
  hint: [
    (p, r) => `(He keeps reading as if you weren't even there… This doesn't look like the right house. Maybe it's ${r.a} with ${p}?)`,
    (p, r) => `(The chair rocks, a page turns, and nothing more. Can't be here… Perhaps ${r.a} with ${p}?)`,
  ],
  repeat: [
    (p, r) => `(He reads on, rocking gently. You'd already thought of this: maybe it's ${r.a} with ${p}…)`,
    (p, r) => `(Another page turned, and not a word. The idea's still the same: ${r.a} with ${p}…)`,
  ],
  nohint: [
    '(He never looked up from the paper… And this house doesn\'t even fit the clue. Better look elsewhere.)',
  ],
  nohintAgain: [
    '(Here again? He keeps reading, rocking in his chair. Not here.)',
    '(The chair creaks, the paper rustles… nothing more. Not here.)',
    '(He adjusts his glasses and reads on. Still not the house in the clue.)',
  ],
  // a seta da DICA acertou a casa dele: na próxima tentativa ali, o narrador nota (uma vez) que nem isso o tirou do jornal
  hit: {
    success: ['(A new hole in the roof, and he never looked up from the paper. But the address checks out: the package was his!)'],
    hint: [(p, r) => `(Not even the arrow got him off the paper… Can't be here. Maybe it's ${r.a} with ${p}?)`],
    repeat: [(p, r) => `(Hole in the roof and all, he reads on. The idea's still the same: ${r.a} with ${p}…)`],
    nohint: ['(Not even the arrow got him to drop the paper… And this house doesn\'t even fit the clue. Better look elsewhere.)'],
    nohintAgain: ['(A new hole in the roof, and he keeps reading. Not here.)'],
  },
};
