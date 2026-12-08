// A library in the shape "Update workout suggestions" stores, with the kinds of names an AI model returns.
// HELD_NAMES lists, by hand, every move in it that a GP or physio has to clear first.
const ex = (name, description, equipment = 'None') => ({ name, description, equipment, sets: 3, reps: '8-12', core: true })

export const AI_LIBRARY = {
  push: {
    bronze: [ex('Wall push-up', 'Hands on the wall, lower and press away.'), ex('Seated dumbbell shoulder press', 'Press light weights overhead from a chair.', 'Dumbbells')],
    gold: [ex('Incline push-up', 'Hands on a bench.'), ex('Arnold press', 'Rotate the palms as you press up.', 'Dumbbells'), ex('Kettlebell floor press', 'Lie down and press up.', 'Kettlebell')],
    platinum: [ex('Full push-up', 'Chest to the floor.'), ex('Kettlebell thruster', 'Squat then drive the bell overhead.', 'Kettlebell'), ex('Bench dip', 'Lower and press up from a bench.', 'Bench'), ex('Kettlebell clean and press', 'Clean the bell to the rack, then press.', 'Kettlebell'), ex('Seated Z-press', 'Sit on the floor, legs straight, and press up.', 'Dumbbells')],
  },
  pull: {
    bronze: [ex('Seated band curl', 'Curl the band up slowly.', 'Resistance band'), ex('Seated cable row', 'Pull the handle to your ribs.', 'Resistance band')],
    gold: [ex('Bent-over dumbbell row', 'Hinge and pull to the hip.', 'Dumbbells'), ex('Hammer curl', 'Neutral grip curl.', 'Dumbbells'), ex('Lat pulldown with band', 'Pull the band down to your chest.', 'Resistance band')],
    platinum: [ex('Dead hang from a bar', 'Hang with straight arms for time.', 'Pull-up bar'), ex('Chin-ups', 'Palms facing you, chin over bar.', 'Pull-up bar'), ex('Concentration curl', 'Elbow on the thigh, curl slowly.', 'Dumbbells'), ex('Scapular pulls', 'From a passive hang, squeeze the shoulder blades down.', 'Pull-up bar'), ex('Active hang', 'Grip the bar with shoulders engaged.', 'Pull-up bar')],
  },
  legs: {
    bronze: [ex('Chair squat', "Sit back to the chair and stand. Don't hold your breath."), ex('Glute bridge', 'Lift the hips and squeeze.')],
    gold: [ex('Goblet squat', 'Hold the bell at the chest and squat.', 'Kettlebell'), ex('Russian kettlebell swing', 'Hinge and swing to chest height.', 'Kettlebell'), ex('Step-up', 'Step onto a low box.', 'Step')],
    platinum: [ex('Farmer carry', 'Walk holding heavy bells at your sides.', 'Kettlebell'), ex('Bulgarian split squat', 'Back foot on a bench.', 'Bench'), ex('Walking lunge', 'Long steps, knee towards the floor.')],
  },
  mobility: {
    bronze: [ex('Seated forward fold', 'Reach towards the toes.'), ex('Cat-cow', 'Round and arch the back on all fours.')],
    gold: [ex('Forearm plank hold', 'Hold a straight line from head to heels.'), ex('Hip flexor stretch', 'Half kneeling, tuck the hips.')],
    platinum: [ex("World's greatest stretch", 'Lunge, rotate and reach.'), ex('Hanging leg raise', 'Hang from a bar and lift the knees.', 'Pull-up bar'), ex('Hanging knee raise', 'Knees to chest from the bar.', 'Pull-up bar'), ex('Ab wheel rollout', 'Kneel and roll the wheel forward.', 'Ab wheel')],
  },
  cardio: {
    bronze: [ex('March in place', 'Lift the knees, swing the arms gently.'), ex('Step touches', 'Side to side.')],
    gold: [ex('Mountain climbers', 'Drive the knees in from a plank.'), ex('Step-ups at a steady pace', 'Keep moving for the set time.', 'Step')],
    platinum: [ex('Kettlebell swing intervals', '30 s of swings, 30 s rest.', 'Kettlebell'), ex('Bear crawl', 'Crawl forward on hands and feet.'), ex('Brisk walk intervals', 'Fast walk, easy walk.'), ex('Waiter walk', 'Walk with one bell locked out above you.', 'Kettlebell')],
  },
}

export const HELD_NAMES = [
  'Seated dumbbell shoulder press',
  'Arnold press',
  'Kettlebell thruster',
  'Seated cable row',
  'Bent-over dumbbell row',
  'Lat pulldown with band',
  'Dead hang from a bar',
  'Chin-ups',
  'Russian kettlebell swing',
  'Farmer carry',
  'Forearm plank hold',
  'Hanging leg raise',
  'Mountain climbers',
  'Kettlebell swing intervals',
  'Bear crawl',
  'Kettlebell clean and press',
  'Seated Z-press',
  'Scapular pulls',
  'Active hang',
  'Hanging knee raise',
  'Ab wheel rollout',
  'Waiter walk',
]
