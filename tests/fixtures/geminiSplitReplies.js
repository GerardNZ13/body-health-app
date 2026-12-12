// Real Gemini (gemini-3.5-flash-lite) replies to the app's own prompts, with every group held, that
// arrived in two parts. Each part's text is copied unchanged from the response body, and each split
// falls where Gemini put it. Where a part is an excerpt, its comment says what is left out.

// A Cardio suggestion with the full kit, as the running app received it. Part 1 keeps only its Platinum+
// tier (the greeting, the Bronze and Gold tiers are left out); part 2 is whole. Gemini put a thought
// signature on the last part, which is still answer text; the signature here is shortened.
export const GEMINI_CARDIO_SPLIT = [
  { text: 'Platinum+ (High energy):\n- Since you have been doing mostly Gold sessions lately, here is your clear progression toward Platinum: A continuous circuit of bodyweight step-ups onto your bench using a faster tempo, followed by low-impact side-' },
  {
    text: 'to-side skaters and light dumbbell suitcase marches (holding dumbbells safely by your sides). Perform 4 rounds with minimal rest between moves.\n- Circuit rules: Breathe out on the effort, and stop each set with two reps left in the tank.\n- End with a gentle mobility cool-down: 90/90 hip switches and a gentle seated forward fold.\n\nWhich of these three options feels right for your body and energy today?',
    thoughtSignature: 'EqQBCqEBAVjVB3u3WEdf035C',
  },
]

// AI insights for a made-up eight-week Sunday weight series. Part 1 keeps only its Platinum+ tier (the
// greeting, the Bronze and Gold tiers are left out); part 2, the closing question, is whole.
export const GEMINI_INSIGHTS_SPLIT = [
  { text: 'Platinum+ (High energy):\nIf you are feeling energised and want to push a little further today, step up to a higher-intensity circuit using lower-body and horizontal pushing movements. Try bodyweight or goblet squats using a manageable weight, combined with incline push-ups, and keep minimal rest between your rounds to support your cardiovascular health.' },
  { text: ' \n\nTo help me tailor this even better for you next time, how is your energy level feeling today, and what sounds most supportive for your body right now?' },
]
