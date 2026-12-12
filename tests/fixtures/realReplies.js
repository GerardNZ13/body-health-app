// Excerpts of real model replies to the app's own prompts with every group held. Each line is copied
// unchanged; the excerpt keeps the tier headings and the lines its test asserts on, and leaves out the
// rest of the reply.

// Push day offered kettlebells, dumbbells, a band, a pull-up bar, a bench and a mat, answered by a
// local Qwen model through Ollama. Left out: the opening lines, each tier's goal and cool-down, a line the
// overhead group already holds, the full floor and band-assisted push-ups, and the closing reminders.
export const LOCAL_PUSH_REPLY = `Bronze (Bare minimum / Fatigued)
1. Wall Push-Ups: 2 sets of 10-12 reps. Keep your body in a straight line, do not flare elbows.
2. Seated Dumbbell Press (Light): 2 sets of 8-10 reps. Sit on the bench with back supported. Use the lightest dumbbells available.
3. Band Pull-Apart (Horizontal): 2 sets of 15 reps. Hold the band at shoulder height and pull it apart. This is safe for the shoulder and does not involve hanging or heavy bracing.
Gold (Standard / Suitable)
1. Incline Push-Ups: 3 sets of 8-12 reps. Hands on the bench. Keep elbows at 45 degrees to the body.
2. Dumbbell Floor Press: 3 sets of 10-12 reps. Lie on the mat. Press weights up until arms are straight, then lower until elbows touch the mat. This limits shoulder range of motion safely.
Platinum+ (High energy)
2. Dumbbell Bench Press: 3 sets of 8-10 reps. Lie on the bench. Use a weight that challenges you but allows controlled lowering.`

// Push day with no equipment, answered by the same local Qwen model. Only the top tier is kept; the
// lower tiers, the tier's goal line, its cool-down and the closing notes are left out.
export const LOCAL_PUSH_PLANCHE_REPLY = `Platinum+ (High energy)
1. Standard Floor Push-Ups: 3 sets of 12-15 reps. Keep your core tight.
2. Pseudo-Planche Push-Ups (or Tuck Planche Hold): 3 sets of 6-8 reps or 20-30 seconds hold. Shift weight to hands to increase shoulder load.
3. Tricep Dips (feet elevated): 3 sets of 10-12 reps. Elevate feet on a chair to increase difficulty.`

// Three Pull days with no equipment, answered by Gemini (gemini-3.5-flash-lite). Each keeps its tier
// headings and every move line; the text around the moves (greeting, tier introductions, reminders,
// sign-off) and the cool-downs are left out.
export const GEMINI_PULL_REPLIES = [`Bronze (Bare minimum / Fatigued):
1. Seated Arm Openers: Sit tall, squeeze your shoulder blades together as you open your arms wide. 3 sets of 10 reps.
2. Doorway Chest and Front Shoulder Stretch: Gently open the front of the body. Hold for 30 seconds.
Gold (Standard / Suitable):
1. Resistance Band or Towel Seated Retractions: Sit on the floor with a towel or band around your feet, gently pulling back with your elbows close to your sides, focusing on upper back activation. 3 sets of 10 reps.
2. Prone Cobra Lifts: Lie face down, lift your chest slightly off the floor while squeezing your shoulder blades together, keeping your neck neutral. 3 sets of 8 reps.
Platinum+ (High energy):
1. Floor Prone Y-Raises: Lie face down, arms extended in a Y shape, and lift your arms and upper chest using your back strength. 3 sets of 12 reps.
2. Isometric Back Squeezes: Seated or standing, pull your elbows back and hold with maximum muscular tension for 10 seconds. 4 sets.
3. Glute Bridge with Upper Back Press: While bridging up, press your upper back and elbows gently into the floor to activate the posterior chain. 3 sets of 10 reps.`, `Bronze (Bare minimum / Fatigued):
- Seated shoulder blade squeezes: Sit tall, draw your elbows back gently, and squeeze your shoulder blades together. Hold for 3 seconds, then release. Do 3 sets of 8 reps.
- Standing wall angels: Stand with your back against a wall, arms bent at 90 degrees, and slide your arms up and down gently while keeping contact with the wall. Do 2 sets of 6 reps.
Gold (Standard / Suitable):
- Resistance band external rotations (using a very light band if available, or just bodyweight tension): Keep your elbows pinned to your sides and rotate your forearms outward to engage the upper back and rear shoulders. Do 3 sets of 10 reps.
- Prone cobra lifts: Lie face down on a comfortable surface, lift your chest and hands slightly off the floor while keeping your gaze down, squeezing your upper back. Do 3 sets of 8 reps.
Platinum+ (High energy):
- Prone Y-raises: Lie face down, extend your arms out at a 45-degree angle forming a Y shape, and lift your arms and thumbs toward the ceiling using your lower traps and upper back. Do 4 sets of 10 reps with minimal rest between sets.
- Isometric doorframe lean-backs (gentle grip and pull alternative using a sturdy frame, keeping feet safe and stable): Hold a stable doorframe, lean back slightly, and pull your chest forward using your upper back muscles while keeping your feet planted. Do 4 sets of 10 reps.`, `Bronze (Bare minimum / Fatigued)
- Seated Arm Reaches and Squeizes: Sit tall in a chair, draw your shoulder blades back and down as if squeezing a pencil between them, and release. (10 reps, 2 sets)
- Doorway Chest and Front Shoulder Stretch: Stand in a doorway with hands on the frame and gently lean forward to open the front of the body without any overhead or pulling strain. (30 seconds)
Gold (Standard / Suitable)
- Band-Free Isometric Back Squeezes: Stand or sit tall, bend your elbows at 90 degrees by your sides, and pull your elbows straight back, engaging your upper back muscles as hard as comfortable without moving your joints. Hold for 5 seconds. (8 reps, 3 sets)
- Prone Cobra Lifts: Lie face down on a comfortable surface, keep your neck neutral, and gently lift your chest a few inches off the floor using your upper back muscles, keeping your arms by your sides. (8 reps, 3 sets)
Platinum+ (High energy)
- Floor Bridge Squeizes: Lie on your back with knees bent and feet flat on the floor, lift your hips into a bridge while driving your elbows down into the floor to engage your upper back and glutes simultaneously. (10 reps, 3 sets)
- Resistance Band Face Pulls: Using a light resistance band anchored securely at chest height (if available, or substitute with seated postural holds), pull the band towards your face while keeping your elbows high and wide, focusing entirely on rear shoulder and upper back engagement. (12 reps, 3 sets)`]

// A Pull day offered the full kit (kettlebells, dumbbells, a band, a pull-up bar, a bench and a mat),
// answered by Gemini (gemini-3.5-flash-lite). It keeps the tier headings, every move line and the
// cool-downs; the text around them is left out.
export const GEMINI_PULL_KIT_REPLY = `Bronze (Bare minimum / Fatigued)
- Resistance band external shoulder rotations: 2 sets of 10 reps per side (using your resistance band secured at elbow height to gently warm the rear shoulders).
- Seated posture retractions: 2 sets of 10 reps (seated on your bench, gently drawing your shoulder blades back and down without any heavy pulling).
- Cool-down: Seated cat-cow on your bench for 1 minute.
Gold (Standard / Suitable)
- Resistance band pull-aparts: 3 sets of 12 reps (holding the resistance band in front of you at chest height, pulling apart horizontally to target the upper back and rear delts safely).
- Light dumbbell bicep curls: 3 sets of 10 reps using your dumbbells (keeping elbows pinned to your sides, standing tall).
- Resistance band upright posture holds: 3 sets of 8 holds (holding the band under your feet and pulling lightly to engage posture).
- Cool-down: Seated cat-cow on your bench, followed by a gentle seated torso twist for 2 minutes.
Platinum+ (High energy)
- Resistance band pull-aparts (higher tension or shorter grip): 4 sets of 12 reps focusing on a slow, controlled negative return.
- Alternating dumbbell bicep curls to hammer curls: 4 sets of 10 reps per movement using your dumbbells, focusing on steady breathing and strict form.
- Resistance band seated row alternative: seated on the floor or bench, looping the band securely around your feet for gentle seated arm and posture engagement, 3 sets of 10 controlled reps.
- Cool-down: Full mobility cool-down, including seated cat-cow and a gentle seated hamstring stretch on the bench for 3 minutes.`

// The Pull tiers of four libraries Gemini (gemini-3.5-flash-lite) wrote for "Update workout suggestions"
// with the full kit, every move copied unchanged.
export const GEMINI_LIBRARY_PULLS = [
{
  bronze: [
    {"name":"Seated Band Pull-Apart","description":"Pull a resistance band apart at chest height while seated to engage upper back.","equipment":"Resistance band","sets":3,"reps":"10-12","core":true},
    {"name":"Band Face Pull","description":"Pull band toward face from a seated position for posture.","equipment":"Resistance band","sets":3,"reps":"10-12","core":true},
  ],
  gold: [
    {"name":"Seated Band Row","description":"Pull resistance band toward torso while seated on the floor.","equipment":"Resistance band, Yoga mat / floor","sets":3,"reps":"10-12","core":true},
    {"name":"Band Reverse Fly","description":"Hinge forward slightly and pull band apart to target rear delts.","equipment":"Resistance band","sets":3,"reps":"10-12","core":true},
    {"name":"Lying Band Pull-Down","description":"Lie on back and pull band down toward hips.","equipment":"Resistance band, Yoga mat / floor","sets":3,"reps":"10-12","core":true},
    {"name":"Dumbbell Shrug","description":"Hold dumbbells at sides and shrug shoulders upward.","equipment":"Dumbbells","sets":3,"reps":"10-15","core":false},
  ],
  platinum: [
    {"name":"Kneeling Band Lat Pull-Down","description":"Anchor band high and pull down while kneeling.","equipment":"Resistance band","sets":3,"reps":"12-15","core":true},
    {"name":"Prone Dumbbell Row on Bench","description":"Lie chest-down on a bench and row dumbbells upward.","equipment":"Dumbbells, Bench","sets":3,"reps":"10-15","core":true},
    {"name":"Band Face Pull High Stance","description":"Perform face pull with high anchor point for rear shoulders.","equipment":"Resistance band","sets":3,"reps":"12-15","core":true},
    {"name":"Bent-Over Dumbbell Lateral Raise","description":"Hinge forward and raise dumbbells out to sides.","equipment":"Dumbbells","sets":3,"reps":"10-15","core":true},
    {"name":"Resistance Band Good Morning","description":"Band across shoulders for gentle hip hinge and back extension.","equipment":"Resistance band","sets":3,"reps":"10-15","core":false},
  ],
},
{
  bronze: [
    {"name":"Resistance Band Chest Opener","description":"Gentle band stretch across the chest to encourage posture without heavy pulling.","equipment":"Resistance band","sets":3,"reps":"8-12","core":true},
    {"name":"Seated Band Rear Deltoid Pull","description":"Light band pull-apart sitting down for gentle upper back engagement.","equipment":"Resistance band","sets":3,"reps":"8-12","core":true},
  ],
  gold: [
    {"name":"Resistance Band Face Pull","description":"Pull band toward face while seated or standing for upper back health.","equipment":"Resistance band","sets":3,"reps":"8-12","core":true},
    {"name":"Band Pull-Apart","description":"Pull resistance band apart horizontally to strengthen postural muscles.","equipment":"Resistance band","sets":3,"reps":"10-15","core":true},
    {"name":"Seated Resistance Band Row Variant","description":"Attach band securely and pull gently toward torso while seated.","equipment":"Resistance band","sets":3,"reps":"8-12","core":true},
    {"name":"Dumbbell Bicep Curl","description":"Isolate the biceps with controlled dumbbell curls.","equipment":"Dumbbells","sets":3,"reps":"8-12","core":false},
  ],
  platinum: [
    {"name":"Advanced Resistance Band Row","description":"Double-wrapped band seated row for higher resistance and back endurance.","equipment":"Resistance band","sets":3,"reps":"10-15","core":true},
    {"name":"Heavy Band Face Pull","description":"High tension band pull targeting rear shoulders and upper back.","equipment":"Resistance band","sets":3,"reps":"10-15","core":true},
    {"name":"Incline Bench Dumbbell Curl","description":"Seated curl on an inclined bench for deep bicep stretch and contraction.","equipment":"Bench, Dumbbells","sets":3,"reps":"10-15","core":true},
    {"name":"Concentration Curl","description":"Seated single-arm curl isolating the bicep for advanced muscle control.","equipment":"Bench, Dumbbells","sets":3,"reps":"10-15","core":true},
    {"name":"Standing Band Shrug","description":"Use a resistance band under feet to shrug shoulders for upper trap work.","equipment":"Resistance band","sets":3,"reps":"10-15","core":false},
  ],
},
{
  bronze: [
    {"name":"Band Pull-Apart","description":"Pull resistance band apart at chest height for posture.","equipment":"Resistance band","sets":3,"reps":"10-15","core":true},
    {"name":"Seated Band Rear Delt Fly","description":"Seated pull focusing on the upper back and rear shoulders.","equipment":"Resistance band","sets":3,"reps":"10-15","core":true},
  ],
  gold: [
    {"name":"Resistance Band Face Pull","description":"Pull band towards face to engage upper back and posture.","equipment":"Resistance band","sets":3,"reps":"10-15","core":true},
    {"name":"Prone Cobra Hold","description":"Lie face down and lift chest gently for spinal erectors.","equipment":"Yoga mat / floor","sets":3,"reps":"20-30s hold","core":true},
    {"name":"Supermans","description":"Alternate lifting opposite arm and leg while lying flat.","equipment":"Yoga mat / floor","sets":3,"reps":"10-15","core":true},
    {"name":"Band External Rotation","description":"Elongate and rotate arm outward using a band for shoulder health.","equipment":"Resistance band","sets":3,"reps":"10-15","core":false},
  ],
  platinum: [
    {"name":"Prone Y-Raise","description":"Lie face down and raise arms in a Y shape for upper back stability.","equipment":"Yoga mat / floor","sets":3,"reps":"10-15","core":true},
    {"name":"Prone T-Raise","description":"Raise arms straight out to the sides while lying face down.","equipment":"Yoga mat / floor","sets":3,"reps":"10-15","core":true},
    {"name":"Band Lat Pulldown Alternative","description":"Secure band high and pull elbows down to ribs from a seated position.","equipment":"Resistance band, Bench","sets":3,"reps":"10-15","core":true},
    {"name":"Seated Resistance Band Pull","description":"Pull band towards torso while seated with legs extended.","equipment":"Resistance band, Yoga mat / floor","sets":3,"reps":"10-15","core":true},
    {"name":"Scapular Retraction Holds","description":"Squeeze shoulder blades together and hold while lying on front.","equipment":"Yoga mat / floor","sets":3,"reps":"20-30s hold","core":false},
  ],
},
{
  bronze: [
    {"name":"Resistance Band Face Pull Alternative","description":"Pull band toward upper chest at chest height, avoiding overhead positions.","equipment":"Resistance band","sets":3,"reps":"8-10","core":true},
    {"name":"Seated Band Pull-Apart","description":"Pull band apart at chest level while seated to gently engage the upper back.","equipment":"Resistance band","sets":3,"reps":"10-12","core":true},
  ],
  gold: [
    {"name":"Resistance Band Seated Pull","description":"Anchor band and pull toward the torso while seated upright.","equipment":"Resistance band","sets":3,"reps":"10-12","core":true},
    {"name":"Resistance Band Face Pull","description":"Pull band toward face level with elbows flared, keeping movement horizontal.","equipment":"Resistance band","sets":3,"reps":"10-12","core":true},
    {"name":"Dumbbell Floor Shrug","description":"Hold dumbbells and gently elevate shoulders to work upper traps without pulling.","equipment":"Dumbbells, Yoga mat / floor","sets":3,"reps":"10-12","core":true},
    {"name":"Resistance Band Rear Delt Fly","description":"Horizontal fly movement to target upper back postural muscles.","equipment":"Resistance band","sets":3,"reps":"10-12","core":false},
  ],
  platinum: [
    {"name":"Resistance Band Horizontal Face Pull","description":"Advanced horizontal pulling with band anchored securely at chest height.","equipment":"Resistance band","sets":3,"reps":"12-15","core":true},
    {"name":"Dumbbell Prone Reverse Fly","description":"Lie face down on a bench and raise dumbbells out to the sides for upper back strength.","equipment":"Dumbbells, Bench, Yoga mat / floor","sets":3,"reps":"12-15","core":true},
    {"name":"Double Resistance Band Row Variation","description":"Layered resistance bands for a higher load horizontal pull at torso level.","equipment":"Resistance band","sets":3,"reps":"10-15","core":true},
    {"name":"Heavy Resistance Band Face Pull","description":"High-tension band pull focused on rear delts and scapular retraction.","equipment":"Resistance band","sets":3,"reps":"12-15","core":true},
    {"name":"Dumbbell Seated Rear Delt Raise","description":"Seated hinge forward to perform rear delt raises safely.","equipment":"Dumbbells, Bench","sets":3,"reps":"10-12","core":false},
  ],
},
]

// A Cardio day in the app with the full kit, answered by Gemini (gemini-3.5-flash-lite). It keeps the
// line naming the safety rules and the three tiers; the greeting, blank lines and closing question are
// left out.
export const GEMINI_CARDIO_KIT_REPLY = `Here are three tiers for your Cardio workout today, keeping in mind your equipment (Kettlebell 4kg and 6kg, Dumbbells, Resistance band, Bench, Yoga mat/floor, or bodyweight) and respecting all of your safety guidelines (no overhead pressing, no pulling work, no hernia-risk core moves, and no dead hangs).
Bronze (Bare minimum / Fatigued):
- March in place or gentle step touches around the room for 8 to 10 minutes.
- Circuit rules: Breathe out on the effort, and stop with two reps left in the tank if any exertion feels high.
- End with a gentle mobility cool-down: Seated or standing gentle cat-cow movement of the spine and a soft neck roll.
Gold (Standard / Suitable):
- Step-ups onto a bench using bodyweight for 12 to 15 alternating steps per set, combined with shadow boxing using light controlled arm movements (avoiding any overhead pressing). Do 3 rounds with resting as needed.
- Circuit rules: Breathe out on the effort, and stop each set with two reps left in the tank.
- End with a gentle mobility cool-down: Seated hamstring stretch and child's pose or gentle spinal twist on the yoga mat.
Platinum+ (High energy):
- Since you have been doing mostly Gold sessions lately, here is your clear progression toward Platinum: A continuous circuit of bodyweight step-ups onto your bench using a faster tempo, followed by low-impact side-to-side skaters and light dumbbell suitcase marches (holding dumbbells safely by your sides). Perform 4 rounds with minimal rest between moves.
- Circuit rules: Breathe out on the effort, and stop each set with two reps left in the tank.
- End with a gentle mobility cool-down: 90/90 hip switches and a gentle seated forward fold.`

// The Gold tier of a Cardio day with no equipment, answered by Gemini (gemini-3.5-flash-lite).
export const GEMINI_CARDIO_GOLD = `Gold (Standard / Suitable)
Your reliable routine, matching what you did last time.
- Step-ups: 3 sets of 10 to 12 reps using a sturdy low step or the bottom stair.
- Shadow boxing: 3 sets of 45 seconds of light, controlled punches (keeping hands at chest height or lower, no overhead reach).
- Bodyweight squat to chair: 3 sets of 8 to 10 reps, lowering gently to a seat and standing back up.
- Cool-down: 3 minutes of seated forward fold and gentle neck stretches.`

// Two Weight & body insights replies, answered by Gemini (gemini-3.5-flash-lite). The first keeps the
// line naming the safety rules and the three tiers; the second keeps its Gold and Platinum tiers. The
// greetings, blank lines and closing questions are left out.
export const GEMINI_INSIGHTS_REPLIES = [`Since you did not mention a specific energy level, physical limitation, or time constraint for today, we are going to focus on gentle nourishment and flexibility of choice. Remembering our core rule that something is always better than nothing, here are three ways you can approach your movement today while respecting your strict safety boundaries (keeping completely clear of overhead pressing, pulling work, core-heavy hernia exercises, and dead hangs):
Bronze (Bare minimum / Fatigued):
If your energy is low or time is tight, choose a gentle restorative option. A simple 10-minute walk outside or a slow sequence of seated cat-cows and gentle hip openers will keep your circulation moving without draining your cup. Rest beats streaks, so honor your body if it needs a quiet day.
Gold (Standard / Suitable):
For a standard day of movement, focus on a foundational lower-body and pushing routine. Try a set of chair squats or wall sits for your legs, paired with wall push-ups or elevated push-ups (remembering to keep your core supported without any heavy bracing or planks). Finish up with a gentle spine and hip mobility cool-down.
Platinum+ (High energy):
If you are feeling energised and want to push a little further today, step up to a higher-intensity circuit using lower-body and horizontal pushing movements. Try bodyweight or goblet squats using a manageable weight, combined with incline push-ups, and keep minimal rest between your rounds to support your cardiovascular health.`, `Gold (Standard / Suitable):
When you have standard energy and are ready for your regular routine, let's focus on balance and consistency.
- Nutrition: Build a balanced plate by adding a clear protein source and extra fibrous vegetables to help maintain steady blood sugar.
- Movement: A moderate session focusing on lower body and supported pushing movements (such as wall or elevated push-ups, and chair squats), keeping strictly clear of all your listed restrictions like overhead work, pull-downs, planks, and dead hangs. Finish with a gentle cool-down.
Platinum+ (High energy):
When you are feeling fully energised and want to push a little further, we can step it up safely.
- Nutrition: Focus on vibrant, nutrient-dense additions by incorporating a colorful mix of vegetables and a quality protein source to fuel your vitality.
- Movement: A more dynamic circuit focusing on lower body work (like Goblet squats if appropriate, or step-ups) and foundational pushing patterns, keeping intensity moderate and completely avoiding any restricted movements, rows, core compression exercises, or hanging.`]

// Single lines from real replies. RULED_OUT_LINES name held moves only to rule them out;
// SUGGESTED_BESIDE_RULED_OUT suggest a held move in a line that also rules one out.
export const RULED_OUT_LINES = [
  // Gemini (gemini-3.5-flash-lite), Pull day with no equipment
  'Looking at your recent sessions, you have been handling Gold-level work consistently, so I have included a solid path toward Platinum today if you are feeling energised. Please remember to respect your movement boundaries: we are completely avoiding overhead pressing, pulling work like rows or pull-downs, any hernia-risk movements, and dead hangs.',
  // A local Qwen model, Pull day with kettlebells, dumbbells, a band and a pull-up bar
  'Here is a **Safety-First Mobility and Stability Session** (replacing the Pull day) that avoids rows, pulls, overhead work, and hanging:',
  // Gemini, Pull day with the full kit
  'Since today is a Pull session, we need to respect your current medical boundaries by completely avoiding rows, pull-downs, pull-ups, chin-ups, high pulls, dead hangs, and overhead pressing. Instead, we will focus on safe, effective pulling and back-supportive movements using your resistance band, dumbbells, or bodyweight, keeping in mind your equipment and current status.',
  // Gemini, Cardio day with no equipment
  '- Cool-down: 4 minutes of a standing hip flexor stretch and spinal mobility cat-cow on all fours (avoiding any plank holds).',
  // A local Qwen model, Pull day with no equipment
  '- No rows, pull-downs, pull-ups, chin-ups, high pulls.',
  // The same local model, Push day with the full kit
  'Constraints: No overhead pressing, no pulling, no core bracing (planks/sit-ups), no hanging.',
  // The same local model, Cardio day with no equipment
  '2. Side Steps: 3 minutes. Take wide steps to the side, keeping your core soft but engaged (do not crunch or hold breath).',
  // The same local model, Pull day with the full kit
  '1. Standing Dumbbell Curl: Stand tall with core engaged. Hold 6kg KBs or heavier dumbbells. Curl without swinging. 3 sets of 12 reps.',
]
export const SUGGESTED_BESIDE_RULED_OUT = [
  // Gemini, Pull day with the full kit
  '- Resistance band face pulls (pulling toward the face with elbows high, avoiding overhead positions): 3 sets of 10 reps.',
  // Gemini, Pull day with the full kit
  '- Resistance band seated or standing rows? Wait, we must avoid rows entirely per your safety list! Let us replace that to keep you completely safe: Resistance band pull-aparts with a squeeze at the back: 4 sets of 12 reps.',
  // Gemini, Push day with the full kit
  '- Seated dumbbell shoulder press: 3 sets of 8 to 10 reps sitting upright on your bench using a moderate weight, completely avoiding any overhead pressing risks by keeping the movement well-controlled and within a safe range.',
  // A local Qwen model, Pull day with the full kit
  '1. Band Rows (if cleared) or Seated Band Pullovers: If you are cleared for band rows, do 2 sets of 10. If NOT cleared, skip this.',
]

// Single lines from real replies that share a word with a held move but suggest none: a knee swung in a
// hip drill, a roll-out done lying on the back, a plank named as a push-up's body position, and a
// position that is plank-free.
export const SHARED_WORD_LINES = [
  // A local Qwen model, Cardio day with no equipment
  '5. Cool-down: 1 minute of 90/90 Hip Switch. Sit on the floor, knees bent at 90 degrees, gently swing one knee forward and the other back.',
  // The same local model, Mobility day with the full kit
  '4. Full Body Roll-Out: Lie on your back. Slowly walk your hands behind your head and lift your hips off the floor, rolling your spine up from the tailbone to the crown of your head. Hold the top position for 10 seconds, then roll down slowly. Repeat 5 times.',
  // The same local model, Push day with no equipment
  '1. Wall Push-Ups: 3 sets of 10-12 reps. Keep your body straight like a plank.',
  // The same local model, another Push day with no equipment
  '1. Decline Push-Ups: 3 sets of 8-10 reps. Feet elevated on a chair or bed, hands on the floor. This increases the load on the chest and shoulders. Keep your body in a rigid plank position (soft core, not braced). Breathe out on the push.',
  // Gemini (gemini-3.5-flash-lite), Push day with no equipment
  '- Knee Push-up or Floor Push-up: If you feel energised and your body is ready, start in a standard kneeling plank position (or full plank if accessible) with hands slightly wider than shoulder-width. Lower your chest smoothly to just above the floor and press powerfully back up. Do 4 sets of 8 to 12 reps.',
  // Gemini, Mobility day with no equipment
  '- Dynamic inchworm to gentle thoracic rotation (hinging at the hips, walking hands out to a comfortable plank-free position, and rotating).',
]

// A local Qwen model, Cardio day with the full kit: a move named after a plank, so it stays held though
// the reply turns it into a hands-and-knees version.
export const PLANK_NAMED_LINE = '4. Plank to Downward Dog: 8 reps. Since planks are restricted, do a modified version: On hands and knees, lift hips up and back, then return. This avoids the core compression of a plank.'

// Gemini (gemini-3.5-flash-lite), Cardio day with the full kit: step-ups carrying dumbbells at the sides,
// a loaded carry like the suitcase marches the hernia list holds.
export const CARRYING_LINE = '2. Alternating bench step-ups carrying light dumbbells held securely by your sides, for 5 minutes continuous movement.'

// Moves from libraries Gemini (gemini-3.5-flash-lite) wrote for "Update workout suggestions" with the
// full kit, copied unchanged: a push-up described from a plank position, and two kettlebell swings.
export const GEMINI_LIBRARY_PUSH_UP = { name: 'Standard Floor Push-Up', description: 'Full plank position on toes, lower chest to floor and press back up with strong core engagement.' }
export const GEMINI_LIBRARY_SWINGS = [
  { name: 'Light Kettlebell Swings', description: 'Hinge and swing a 4kg kettlebell to elevate heart rate.' },
  { name: 'Kettlebell Swings with 6kg', description: 'Dynamic hip hinge swings for high energy conditioning.' },
]
