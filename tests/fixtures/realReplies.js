// Excerpts of real model replies to the app's own workout prompt with every group held. Each line is
// copied unchanged; the excerpt keeps the tier headings and the lines its test asserts on, and leaves
// out the rest of the reply.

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

// Two Pull days with no equipment, answered by Gemini (gemini-3.5-flash-lite). Each keeps its tier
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
- Isometric doorframe lean-backs (gentle grip and pull alternative using a sturdy frame, keeping feet safe and stable): Hold a stable doorframe, lean back slightly, and pull your chest forward using your upper back muscles while keeping your feet planted. Do 4 sets of 10 reps.`]
