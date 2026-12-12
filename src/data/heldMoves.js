/**
 * Move groups held back until a GP or physio clears them.
 *
 * A group is held unless its clearance record names who cleared it and when: a bare switch flip
 * never releases a group. Every profile starts with every group held, until the person says on
 * Personal that these holds don't apply to them (a profile on someone else's phone).
 *
 * Matching runs on an exercise's name and description, lower-cased, so the same check covers the
 * built-in library, any AI-made library and lines of an AI reply.
 */

// A breathing reminder ("avoid holding your breath", "try not to hold your breath") is advice, not a
// held move: a negating word earlier in the same clause exempts a breath-hold or Valsalva mention.
// A clause ends at . ; : , ! or ?, so "No rest between sets; hold your breath" stays held.
const NOT_NEGATED = String.raw`(?<!\b(?:avoid\w*|not|no|never|don['’]t|without)\b[^.;:,!?]*)`

// A swing of the arms, legs or one knee is not a swing move: an arm swing while marching, leg swings, or
// a 90/90 hip switch that swings one knee (as a real local model reply put it). A limb after a hyphen or
// after "single", "one", "two" or "double" names the swing move itself ("single-arm swing", "one arm
// swings"), and so does a swing counted per arm ("swings each arm"), so those stay held. Only "your",
// "the" or "both" arms make an arm swing after the word; legs, knees and feet take more.
const SWING_LIMB_BEFORE = String.raw`(?<!(?<![\w-])(?<!\b(?:single|one|two|double) )(?:arms?|legs?|knees?) )`
const SWING_LIMB_AFTER = String.raw` (?:(?:your|the|both) )?arms\b| (?:(?:one|your|the|both|each|either|other) ){0,2}(?:legs?|knees?|foot|feet)\b`
const SWING = new RegExp(String.raw`${SWING_LIMB_BEFORE}\bswings?\b(?!${SWING_LIMB_AFTER})`)

// Right after "no", "not", "never" or "without", the -ing form of a move rules it out, as in form cues ("curl
// without swinging or using momentum", "no carrying or lifting"). The ruled-out list reads a later item that
// starts with a verb ("or using momentum") as an instruction and keeps the line held, so the -ing patterns
// below skip these words themselves. A cue that sets a limit still suggests the move ("never carrying more
// than 4 kg", "no planking for more than 20 s"), so the move word counts when the next word is a limit word
// (more, longer, higher, heavier, above, past, beyond, over) or a number follows in the same clause.
const NOT_RIGHT_AFTER_CUE = String.raw`(?:(?<!\b(?:no|not|never|without) )|(?=\w+(?: (?:more|longer|higher|heavier|above|past|beyond|over)\b|[^.;:,!?]*\d)))`

// "Swinging" names the swing move as well ("swinging kettlebells", "kettlebell swinging") and takes the same
// limb rules ("march on the spot, swinging your arms"). Swinging the body or torso is a curl's form cue
// ("avoid swinging your body"), not the move.
const SWINGING = new RegExp(String.raw`${SWING_LIMB_BEFORE}${NOT_RIGHT_AFTER_CUE}\bswinging\b(?!${SWING_LIMB_AFTER}| (?:your |the )?(?:body|torso|trunk|upper body)\b)`)

// "Carrying" is the carry move ("carrying kettlebells for 30 m"), loaded or not, as "carry" is, except in its
// other senses: carrying on or over with no object ("carrying on your shoulder" and "carrying over 8 kg" are
// carries), carrying out or through, carrying yourself tall, carrying tension or stress, and carrying weight
// or fat around your middle, which describes the body. Weight anywhere else ("carrying extra weight in a
// backpack") is a load. Any run of amount words may come before tension, weight or fat ("a little more").
const CARRY_AMOUNT = String.raw`(?:(?:a lot of|a bit of|a little|some|any|too much|much|more|less|extra|excess|body) )*`
const CARRYING = new RegExp(String.raw`${NOT_RIGHT_AFTER_CUE}\bcarrying\b(?! (?:on|over)\b(?! (?:your|the|one|two|three|four|each|both|half|a|an|my)\b| \d)| (?:out|through|yourself)\b` +
  String.raw`| ${CARRY_AMOUNT}(?:tension|stress|tightness)\b` +
  String.raw`| ${CARRY_AMOUNT}(?:weight|fat) (?:around|on|in) (?:your|the) (?:middle|midsection|belly|stomach|tummy|waist|waistline|abdomen)\b(?! of\b))`)

// A plank named as the body position of a push-up or press-up is that push-up's form, not a plank hold.
// Real replies cued "Wall Push-Ups: ... keep your body straight like a plank", "Decline Push-Ups: ... in a
// rigid plank position" and "Knee Push-up or Floor Push-up: ... start in a standard kneeling plank position
// (or full plank if accessible)", and a library "Standard Floor Push-Up" starts "full plank position on
// toes". A plank is let through only when all four hold:
// - the line's own move, its words before the first colon, comma, full stop, semicolon or bracket, is a
//   push-up ("push-up position" there describes a plank and "press up" is a verb, so neither counts);
// - the plank is the push-up's body position: it follows a cue ("like", "in a", "from a") and either its
//   sentence names the body before it or it reads "plank position"; or it comes as "<push-up word> plank
//   position" right after the push-up word and its colon; or it is the "position (or full plank"
//   alternative. So a side, forearm or listed plank position ("push-ups, high plank position") does not
//   count, and neither does a plank for a second move ("Push-ups: 3 x 10. Afterwards, get into a plank");
// - nothing suggests a second move: no number in the plank's own sentence (up to . ; ! or ?), which would
//   count that move's sets, and no second colon before the plank, which would name that move;
// - nothing on the line holds it, times it, counts breaths, stays, rests, pauses, or goes on to another
//   step ("until", "then", "plus", "next", "afterwards", "followed", "finish").
// So "plank to push-up", "push-up to side plank position" and "shoulder taps from a high plank (push-up
// position)" stay held. "Plank-free" says there is no plank.
// Patterns run on one line at a time (a library move's name and description joined by a space), so ^ is
// the line's start and . reaches no further than its end.
const PUSH_UP_WORD = String.raw`\b(?:push|press)(?:-?ups?| ups)\b`
const PUSH_UP_MOVE = String.raw`^[^a-z0-9]*(?:\d+[.)]\s*)?[^:,.;!?()]*${PUSH_UP_WORD}(?!\s+position)`
const PLANK_ADJECTIVE = String.raw`(?:full|high|standard|kneeling|knee|modified|rigid|solid|strong|straight|straight-arm|neutral)`
const PLANK_WORDS = String.raw`(?:(?:a|an|the|your)\s+)?(?:${PLANK_ADJECTIVE}[\s-]+)*`
const PLANK_CUE_BEFORE = String.raw`\b(?:like|as|from|in|into)\s+${PLANK_WORDS}`
const PLANK_ALTERNATIVE = String.raw`\bposition\s*\(\s*(?:or|and)\s+${PLANK_WORDS}`
const PLANK_POSITION_START = String.raw`${PUSH_UP_WORD}[*:]*\s+(?:(?:a|an|the|your)\s+)?(?:${PLANK_ADJECTIVE}[\s-]+)+`
const PLANK_DOUBT = String.raw`(?:(?<!breath[- ]?)\bhold(?:s|ing)?\b(?!\s+(?:your\s+|the\s+)?breath)|\bheld\b|\bisometric\b|\bstatic\b` +
  String.raw`|\b\d+\s*s\b|\b(?:secs?|seconds?|mins?|minutes?)\b|\b(?:\d+|one|two|three|four|five|six|seven|eight|nine|ten|few|several)\s+(?:\w+\s+)?breaths?\b` +
  String.raw`|\b(?:stay|remain|rest|pause|wait)(?:s|ed|ing)?\b|\b(?:until|then|plus|next|afterwards?|followed|finish(?:es|ed|ing)?)\b)`
const PLANK = new RegExp(String.raw`\bplanks?\b(?!-free)` +
  String.raw`(?:(?!(?<=${PLANK_CUE_BEFORE}planks?)(?:(?<=\bbody\b[^.;!?]*)|\s+position))(?<!${PLANK_ALTERNATIVE}planks?)(?!(?<=${PLANK_POSITION_START}planks?)\s+position)` +
  String.raw`|(?<!${PUSH_UP_MOVE}.*)|(?<=\d[^.;!?]*)|(?=[^.;!?]*\d)|(?<=:[^:]*:.*)|(?<=${PLANK_DOUBT}.*)|(?=.*${PLANK_DOUBT}))`)

// A spinal or body roll-out done lying on your back is not an ab rollout: a real local model reply named a
// spinal roll-up "Full Body Roll-Out: Lie on your back". An ab rollout is done kneeling or from a plank, on
// a wheel, ball, bar or weights. So a roll-out is let through only when it is named a spinal, spine or body
// roll-out, the line lies on the back, and the line names none of those; a bare "rollouts" stays held.
const SPINAL_ROLL_OUT = String.raw`\b(?:spinal|spine|body)\s+roll-?outs?`
const ON_BACK = String.raw`\b(?:on\s+(?:your|the)\s+back|supine)\b`
const ROLLOUT_KIT = String.raw`\b(?:abs?|kneel\w*|on\s+(?:your\s+|both\s+)?knees|wheel|barbell|bar|ball|dumbbells?|kettlebells?|sliders?|towel|planks?)\b`
const ROLL_OUT = new RegExp(String.raw`roll-?outs?\b(?:(?<!${SPINAL_ROLL_OUT})|(?<!${ON_BACK}.*)(?!.*${ON_BACK})|(?<=${ROLLOUT_KIT}.*)|(?=.*${ROLLOUT_KIT}))`)

export const HOLD_GROUPS = [
  {
    id: 'overhead',
    label: 'Overhead pressing',
    examples: 'shoulder, overhead and push presses, clean and press, z-press, pike push-up, waiter walks',
    // A press named only by stance and kit ("Seated Dumbbell Press", as a real AI reply put it) is the
    // upright shoulder press; chest presses name the chest, floor or bench, so they stay. A kneeling
    // press-up is a push-up, not a press.
    patterns: [/shoulder press/, /overhead/, /push press/, /\bpike\b/, /\+ ?press/, /military press/, /arnold press/, /thruster/, /\bjerk\b/, /\bsnatch/, /handstand/, /clean (and|&|n) press/, /\bz-? ?press/, /waiter/, /\b(?:seated|standing|kneeling)\s+(?:(?:(?:single|one)[- ]arm|alternating|double)\s+)?(?:(?:dumbbell|db|kettlebell|kb|barbell)s?\s+)?press\b(?![- ]?ups?\b)/],
  },
  {
    id: 'pulling',
    label: 'Pulling work',
    examples: 'rows, pull-downs, pull-ups, chin-ups, high pulls, pull-aparts, face pulls, band rear-delt flyes',
    // Real AI replies for a Pull day with pulling held described rows by their motion and never named
    // them ("pull your elbows back", "pulling back with your elbows", a doorframe lean where you "pull
    // your chest forward"). That motion is a row, loaded or not, so it is held too. They also named a
    // pull-apart by its motion ("pull band apart") and pulled a band held under the feet; a curl or a
    // stretch that anchors a band or towel at the feet stays. Rows renamed "Seated Resistance Band
    // Pull" were described as pulling the band toward the torso; a stretch that pulls a heel toward the
    // hip stays. A band rear-delt fly is the band pull-apart under another name; a dumbbell rear-delt
    // fly or raise is not a pull-apart, so it stays.
    patterns: [/\brows?\b/, /\browing\b/, /pull-?down/, /pull-?ups?\b/, /chin-?ups?\b/, /face pull/, /pull-?apart/, /high pull/, /\blat (pull|raise)/, /renegade/, /\b(?:pull|draw|drive|squeez)\w*\s+(?:your\s+|the\s+|both\s+)?elbows?\s+(?:\w+\s+)?back\b/, /\bpull\w*\s+back\s+with\s+(?:your\s+)?elbows?\b/, /\bpull\w*\s+(?:your\s+)?(?:chest|body|torso)\s+(?:forward|towards?|to|up)\b/, /\bpull\w*\s+(?:\w+\s+){0,3}apart\b/, /(?<!\b(?:curl|stretch)[^.;]*)\b(?:band|towel)\b(?![^.;]*\b(?:curl|stretch))[^.;]*\b(?:under|around)\s+(?:your\s+|both\s+|the\s+)?feet\b[^.;]*\bpull/, /(?<!\bstretch[^.;]*)\bpull(?:s|ing)?\s+(?:\w+\s+){0,3}(?:towards?|to|into)\s+(?:your\s+|the\s+)?(?:torso|ribs?|ribcage|waist|hips?)\b(?![^.;]*\bstretch)/, /\bband\b[^.;]*\b(?:reverse|rear[- ]?delt\w*)\s+fl(?:y|ies|yes)\b/],
  },
  {
    id: 'hernia',
    label: 'Hernia list',
    examples: 'kettlebell swings, planks, sit-ups, crunches, ab wheel rollouts, heavy carries, breath-holding',
    // SWING, SWINGING, PLANK, CARRYING and ROLL_OUT above let through lines that only share the word. A
    // planche (a tuck planche hold or a pseudo-planche push-up, as a real local model reply put it) braces
    // the body on straight arms leaning further forward than a plank, so it is held with planks. "Planking"
    // is the plank move ("planking: 3 x 30 s"); PLANK's push-up position cues read "plank" alone.
    patterns: [SWING, SWINGING, PLANK, new RegExp(String.raw`${NOT_RIGHT_AFTER_CUE}\bplanking\b`), /\bplanche/, /sit-?ups?\b/, /\bcrunch/, /\bcarr(y|ies)\b/, CARRYING, /farmer/, /suitcase/, /mountain climber/, /bear crawl/, new RegExp(NOT_NEGATED + 'breath-?hold'), new RegExp(NOT_NEGATED + '\\bhold(ing)? (your|the) breath'), new RegExp(NOT_NEGATED + 'valsalva'), /\bv-?ups?\b/, /hanging (leg|knee) raise/, /ab[- ]?wheel/, ROLL_OUT],
  },
  {
    id: 'dead-hang',
    label: 'Dead hang',
    examples: 'any hang from a bar: dead, active or scapular hangs, hanging knee or leg raises',
    patterns: [/\bhangs?\b/, /\bhanging\b/],
  },
]

export const HOLD_GROUP_IDS = HOLD_GROUPS.map((g) => g.id)

// A move named only to rule it out is not a suggestion of it. Real replies wrote "(avoiding any
// overhead pressing)", "no overhead reach", "without any heavy bracing or planks" and "completely
// avoiding any restricted movements, rows, core compression exercises, or hanging", and lost safe moves
// or whole tiers for it. A match is let through only when it sits inside a ruled-out list: a negating
// word, then items made only of move names and the words below, ending where its sentence, bracket or
// clause ends. Anything else beside a held move ("avoid arching your back in the plank", "no rest, kettlebell
// swings", "no heavy rows", a number of sets) keeps the line held, so a doubtful line is still left out.
const NEGATING = /^(?:no|not|never|without|neither)$/
// Only these carry a list on after a join ("no pulling, no hanging"): "avoid rows, not planks" spares the planks.
const CONTINUING = /^(?:no|never|without)$/
const AVOIDING = /^avoid(?:s|ed|ing)?$/
// A word earlier in the clause that cancels the cue: any n't word ("don't avoid planks", "mightn't avoid
// planks"), the common ones written without the apostrophe ("dont avoid planks"; a bare "nt" ending would
// also take "current" and "important"), "never without a plank", "stop avoiding planks", "instead of
// avoiding rows", "rather than avoiding planks".
const NEGATION_BEFORE = /^(?:no|not|never|without|nor|neither|cannot|avoid\w*|stop(?:s|ped|ping)?|quit(?:s|ting)?|forget(?:s|ting)?|ignor(?:e|es|ed|ing)|instead|rather|than|\w+n['’]t|(?:do|does|did|is|are|was|were|ca|wo|ai|sha|should|would|could|might|must|need|have|has|had)nt)$/
const JOINS = new Set(['or', 'and', 'nor'])
// Words that may stand between a comma and a contrasting "not": "avoid crunches, but not planks".
const CONTRAST = /^(?:but|yet|though|although)$/
// Words a ruled-out list may hold besides move names: determiners and the general names replies give
// the held groups ("pulling work", "core-heavy hernia exercises", "any restricted movements").
const LIST_WORDS = new Set(('any all the a an your other similar such as like including of kind kinds type types form forms ' +
  'variation variations version versions listed restricted restriction restrictions prohibited barred held traditional risk risks risky ' +
  'move moves movement movements exercise exercises work press presses pressing pull pulls pulling reach reaching ' +
  'loading load loads motion motions position positions strain bracing brace compression pressure high-pressure ' +
  'core core-heavy core-loading core-bracing core-pressure abdominal ab abs hernia hernia-risk hernia-risky hernia-list ' +
  'hold holds holding breath').split(' '))
// Kit and stance words only describe a named move ("kettlebell swings", "dead hangs from a bar"); on
// their own after a negation ("no band, planks and bridges") they are not part of a ruled-out list.
const BESIDE_MOVE_WORDS = new Set('kettlebell kettlebells kb dumbbell dumbbells db barbell band bands resistance dead bar from lifting lifts'.split(' '))
// "Heavy" beside a held move ("avoid heavy swings") can invite a light one, so it only describes other items.
const NOT_BESIDE_MOVE_WORDS = new Set(['heavy'])
// A determiner inside an item starts the object of an instruction ("hold the plank", "pull the band
// apart"), unless the word before it leads into one ("any of the", "dead hangs from a bar").
const DETERMINERS = new Set(['the', 'a', 'an', 'your'])
const BEFORE_DETERMINER = new Set(['any', 'all', 'other', 'of', 'from', 'as', 'like', 'including', 'such'])
// A later item that names a move and starts with one of these, or its -s or -ing form, is an
// instruction, not another ruled-out item: "no rows, hang from the bar", "avoid swings, pressing
// dumbbells overhead". A general word right after the verb makes it a name again ("pulling work like rows").
const VERBS = new Set('press pull reach hold brace load lift move work swing carry hang plank crunch row jerk snatch'.split(' '))
const GENERAL_NOUNS = new Set('work move moves movement movements exercise exercises variation variations motion motions'.split(' '))
function isVerb(w) {
  return [w, w.replace(/(?:ing|e?s)$/, ''), w.replace(/ing$/, 'e'), w.replace(/ies$/, 'y')].some((base) => VERBS.has(base))
}
// Emphasis and quote marks stop a list: in "**no pulling** kettlebell swings" the label ends at the
// marks. Like a comma, they end an open list only where a sentence would, since "no overhead work,
// planks **3 x 30 s**" suggests the planks. A cancelling word behind them still counts ("**don't** avoid planks").
const MARK = /^["“”'’*_`]$/

const GLOBAL = new Map()
function globalOf(pattern) {
  if (!GLOBAL.has(pattern)) GLOBAL.set(pattern, new RegExp(pattern.source, pattern.flags.includes('g') ? pattern.flags : `${pattern.flags}g`))
  return GLOBAL.get(pattern)
}
const ALL_PATTERNS = HOLD_GROUPS.flatMap((g) => g.patterns)

function tokenize(t) {
  const tokens = []
  for (const m of t.matchAll(/[a-z0-9]+(?:['’-][a-z0-9]+)*|\n|[^\sa-z0-9]/g)) {
    tokens.push({ s: m[0], start: m.index, end: m.index + m[0].length, word: /^[a-z0-9]/.test(m[0]), mark: MARK.test(m[0]) })
  }
  return tokens
}

/**
 * One list item, tokens[from..to): null unless every word is a move name or a list word. later: the
 * item follows a join without its own negating word, so it could instead start an instruction.
 */
function listItem(t, tokens, from, to, later) {
  const start = tokens[from].start
  const item = t.slice(start, tokens[to - 1].end)
  const moves = ALL_PATTERNS.flatMap((p) => [...item.matchAll(globalOf(p))].map((m) => [m.index + start, m.index + start + m[0].length]))
  const hasMove = moves.length > 0
  if (later && hasMove && to - from > 1 && isVerb(tokens[from].s) && !GENERAL_NOUNS.has(tokens[from + 1].s)) return null
  for (let i = from; i < to; i++) {
    const { s, start: a, end: b } = tokens[i]
    if (i > from && DETERMINERS.has(s) && !BEFORE_DETERMINER.has(tokens[i - 1].s)) return null
    // Some patterns match a stem ("crunch", "pull-down"), so a word a match reaches into is that move.
    if (moves.some(([x, y]) => x < b && a < y)) continue
    if (LIST_WORDS.has(s) || (hasMove ? BESIDE_MOVE_WORDS.has(s) : NOT_BESIDE_MOVE_WORDS.has(s))) continue
    return null
  }
  return { hasMove }
}

/** Items joined by , or and nor / & inside brackets right after an item ("core bracing (planks/sit-ups)"). */
function bracketAfter(t, tokens, j) {
  if (tokens[j]?.s !== '(') return null
  let k = j + 1
  let hasMove = false
  for (;;) {
    let e = k
    while (tokens[e]?.word && !JOINS.has(tokens[e].s)) e++
    // Every bracketed item counts as later: "no planks (hang from the bar)" may say what to do instead.
    const item = e > k && listItem(t, tokens, k, e, true)
    if (!item) return null
    hasMove ||= item.hasMove
    const next = tokens[e]
    if (next?.s === ')') return { j: e + 1, hasMove }
    if (next?.s === ',' && JOINS.has(tokens[e + 1]?.s)) k = e + 2
    else if (next && (next.s === ',' || next.s === '/' || next.s === '&' || JOINS.has(next.s))) k = e + 1
    else return null
  }
}

/**
 * Whether a list may end before tokens[j]. A colon ends it only at the end of the line, since what
 * follows a colon describes the last item ("planks: 3 x 30 s"). A list joined by bare commas with no
 * "or" or "and" yet (open) ends only where a sentence or bracket does: before another comma, a bracket
 * or an emphasis mark, its last item may be a suggestion with its details after ("no overhead work,
 * planks, 3 x 30 s").
 */
function endsList(tokens, j, open) {
  const next = tokens[j]
  if (!next || next.s === '\n') return true
  if (['.', ';', '!', '?', ')', ']', '—', '–', '-'].includes(next.s)) return true
  if (next.s === ':') return !tokens[j + 1] || tokens[j + 1].s === '\n'
  if (next.s === ',' || next.s === '(' || next.mark) return !open
  return false
}

/**
 * End of the ruled-out list starting at tokens[k], or null. cue 'avoid': "avoid" or "clear of", which
 * rules out every item of a list ("avoiding any restricted movements, rows, ..., or hanging"). Cue 'no':
 * "no", "never", "neither" or "without", after which a bare comma may instead end the negation and start
 * a suggestion ("no core work, planks and crunches"), so there a comma list holds only while each item
 * beside the comma is a move ("no rows, pull-downs, pull-ups") or once an "or" closes it ("no overhead
 * pressing, pulling work, hernia-risk movements, or dead hangs"); "and" does not close it. Cue 'not':
 * a bare comma ends the list, since "not planks, crunches" offers the crunches.
 */
function listEnd(t, tokens, k, cue) {
  let end = null
  let join = null
  let open = false
  let unsure = false
  let prevMove = false
  for (;;) {
    let cued = false
    if (join && CONTINUING.test(tokens[k]?.s ?? '')) {
      k++
      cued = true
    }
    let j = k
    while (tokens[j]?.word && !JOINS.has(tokens[j].s)) j++
    const item = j > k && listItem(t, tokens, k, j, !!join && !cued)
    if (!item) break
    let hasMove = item.hasMove
    if (join === 'comma' && !cued) {
      open = true
      if (cue !== 'avoid' && !(prevMove && hasMove)) unsure = true
    } else if (join === 'or') {
      open = false
      unsure = false
    } else if (join === 'and') {
      open = false
    }
    // Moves in brackets after a general item are its examples ("core bracing (planks/sit-ups)"); after
    // a move they may be its alternative ("no sit-ups (planks)").
    let bracket = bracketAfter(t, tokens, j)
    if (bracket?.hasMove && item.hasMove) bracket = null
    if (bracket) {
      j = bracket.j
      hasMove ||= bracket.hasMove
    }
    prevMove = hasMove
    if (!unsure && endsList(tokens, j, open)) end = tokens[j - 1].end
    const next = tokens[j]
    const word = next?.s === ',' && JOINS.has(tokens[j + 1]?.s) ? tokens[j + 1] : next
    if (next?.s === ',' && word !== next) {
      join = word.s === 'and' ? 'and' : 'or'
      k = j + 2
    } else if (next?.s === ',') {
      if (cue === 'not') break
      join = 'comma'
      k = j + 1
    } else if (next && (next.s === '/' || next.s === 'or' || next.s === 'nor')) {
      join = 'or'
      k = j + 1
    } else if (next && (next.s === '&' || next.s === 'and')) {
      join = 'and'
      k = j + 1
    } else {
      break
    }
  }
  return end
}

/** Whether a cue comes before tokens[j] in the same sentence, across commas and joins. */
function cueBefore(tokens, j) {
  for (let b = j - 1; b >= 0 && (tokens[b].word || tokens[b].mark || tokens[b].s === ','); b--) {
    if (NEGATING.test(tokens[b].s) || AVOIDING.test(tokens[b].s) || tokens[b].s === 'clear') return true
  }
  return false
}

/** Character ranges of the ruled-out lists in a lower-cased line. */
function ruledOutSpans(t) {
  const tokens = tokenize(t)
  const spans = []
  for (let i = 0; i < tokens.length; i++) {
    const { s, word, start } = tokens[i]
    if (!word) continue
    let k
    let cue
    if (NEGATING.test(s)) [k, cue] = [i + 1, s === 'not' ? 'not' : 'no']
    else if (AVOIDING.test(s)) [k, cue] = [i + 1, 'avoid']
    else if (s === 'clear' && tokens[i + 1]?.s === 'of') [k, cue] = [i + 2, 'avoid']
    else continue
    let flipped = false
    for (let b = i - 1; b >= 0 && (tokens[b].word || tokens[b].mark); b--) if (NEGATION_BEFORE.test(tokens[b].s)) flipped = true
    if (flipped) continue
    // "Avoid rows, not planks" and "avoid crunches, but not planks" contrast the planks with what was
    // ruled out, so they are allowed.
    let p = i - 1
    while (tokens[p]?.mark || CONTRAST.test(tokens[p]?.s ?? '')) p--
    if (s === 'not' && tokens[p]?.s === ',' && cueBefore(tokens, p)) continue
    const end = listEnd(t, tokens, k, cue)
    if (end != null) spans.push([start, end])
  }
  return spans
}

/** True when a clearance record says who cleared the group and when. */
export function isCleared(record) {
  return !!(record && typeof record.by === 'string' && record.by.trim() && typeof record.on === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(record.on))
}

/**
 * Key in the saved clearances for "these holds don't apply to me": { on: 'YYYY-MM-DD' }, the day it
 * was chosen. Kept beside the per-group records so saved profiles and exports carry it unchanged.
 */
export const HOLDS_DONT_APPLY = 'holdsDontApply'

export function holdsDontApply(clearances) {
  const record = clearances?.[HOLDS_DONT_APPLY]
  return !!(record && typeof record.on === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(record.on))
}

/** Ids of the groups still held, from the saved clearances ({ [groupId]: { by, on } }). */
export function getHeldGroupIds(clearances) {
  const c = clearances && typeof clearances === 'object' ? clearances : {}
  if (holdsDontApply(c)) return []
  return HOLD_GROUP_IDS.filter((id) => !isCleared(c[id]))
}

/** Ids of the held groups a piece of text suggests: a mention inside a ruled-out list does not count. */
export function heldGroupsInText(text, heldIds) {
  const t = (text || '').toLowerCase()
  if (!t) return []
  let spans
  const suggested = (p) => {
    if (!p.test(t)) return false
    spans ??= ruledOutSpans(t)
    return [...t.matchAll(globalOf(p))].some((m) => !spans.some(([a, b]) => a <= m.index && m.index + m[0].length <= b))
  }
  return HOLD_GROUPS.filter((g) => heldIds.includes(g.id) && g.patterns.some(suggested)).map((g) => g.id)
}

export function isExerciseHeld(exercise, heldIds) {
  if (!heldIds?.length || !exercise) return false
  return heldGroupsInText(`${exercise.name || ''} ${exercise.description || ''}`, heldIds).length > 0
}

/** Library ({ push: { bronze: [...] } }) with held moves removed from every session and tier. */
export function filterLibrary(library, heldIds) {
  if (!library || typeof library !== 'object' || !heldIds?.length) return library
  const out = {}
  for (const [session, tiers] of Object.entries(library)) {
    if (!tiers || typeof tiers !== 'object') continue
    out[session] = {}
    for (const [tier, list] of Object.entries(tiers)) {
      out[session][tier] = Array.isArray(list) ? list.filter((e) => !isExerciseHeld(e, heldIds)) : list
    }
  }
  return out
}

/** Workout result ({ bronze, gold, platinum, ... }) with held moves removed; for results saved before a group was held. */
export function filterWorkoutResult(result, heldIds) {
  if (!result || !heldIds?.length) return result
  const out = { ...result }
  for (const tier of ['bronze', 'gold', 'platinum']) {
    if (Array.isArray(out[tier])) out[tier] = out[tier].filter((e) => !isExerciseHeld(e, heldIds))
  }
  return out
}

/**
 * Remove every line of free text (an AI reply or a saved suggestion) that suggests a held move: one
 * naming it anywhere outside a ruled-out list ("avoiding any overhead pressing" names it only to rule it out).
 * Returns { text, removed } where removed counts the dropped lines.
 */
export function filterSuggestionText(text, heldIds) {
  if (typeof text !== 'string' || !heldIds?.length) return { text, removed: 0 }
  let removed = 0
  const kept = text.split('\n').filter((line) => {
    if (heldGroupsInText(line, heldIds).length > 0) {
      removed++
      return false
    }
    return true
  })
  let out = kept.join('\n')
  if (removed > 0) {
    out += `\n\n(${removed} line${removed === 1 ? '' : 's'} left out: moves held back until a GP or physio clears them.)`
  }
  return { text: out, removed }
}

/** Prompt lines telling the AI which moves it must not suggest. Empty when nothing is held. */
export function heldMovesPromptBlock(heldIds) {
  if (!heldIds?.length) return ''
  const lines = HOLD_GROUPS.filter((g) => heldIds.includes(g.id)).map((g) => `- ${g.label}: ${g.examples}`)
  return `\nMoves held back until a GP or physio clears them. Never suggest these or variations of them:\n${lines.join('\n')}\n`
}
