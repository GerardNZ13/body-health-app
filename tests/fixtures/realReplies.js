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
// sign-off) and the cool-downs are left out. The third also leaves out a doorway stretch the overhead
// group drops because it says it avoids overhead strain.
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
