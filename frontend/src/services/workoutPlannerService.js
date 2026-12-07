/**
 * NutriNest – Advanced Personalized Gym Workout System Service
 * Provides structured 11-muscle Gym Exercise Library with alternatives,
 * 7-step Gym Onboarding config, Intelligent Plan Generator (First-Week Beginner,
 * Gradual Return-to-Gym, and Custom/Split routines), Split Progression Evaluator,
 * Progressive Overload & Recovery Guardrails, and Workout Session Tracking.
 */

const DAY_ORDER = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const SHORT_DAYS = {
  Monday: 'MON',
  Tuesday: 'TUE',
  Wednesday: 'WED',
  Thursday: 'THU',
  Friday: 'FRI',
  Saturday: 'SAT',
  Sunday: 'SUN'
};

const MUSCLE_GROUPS = [
  'Chest',
  'Back',
  'Shoulders',
  'Biceps',
  'Triceps',
  'Forearms',
  'Quads',
  'Hamstrings',
  'Glutes',
  'Calves',
  'Abs and Core'
];

const EXERCISE_LIBRARY = [
  // ================= CHEST =================
  {
    name: 'Barbell Bench Press',
    muscleGroup: 'Chest',
    targetMuscle: 'Pectoralis Major (Mid Chest)',
    secondaryMuscles: ['Anterior Deltoids', 'Triceps'],
    equipment: 'Barbell & Flat Bench',
    sets: 3,
    reps: '8-10',
    rest: '90-120 sec',
    difficulty: 'Intermediate',
    instructions: 'Lie flat with feet planted, retract shoulder blades, grip slightly wider than shoulders, lower bar to mid-chest with control, and press up.',
    commonMistakes: ['Flaring elbows to 90 degrees', 'Bouncing bar off the chest', 'Lifting hips off the bench'],
    safetyTips: ['Use safety pins or a spotter on heavier sets', 'Keep wrists stacked directly over forearms'],
    contraindications: ['shoulder'],
    alternatives: [
      { name: 'Dumbbell Bench Press', equipment: 'Dumbbells & Flat Bench', difficulty: 'Beginner', reason: 'Allows natural shoulder path and independent arm stability' },
      { name: 'Chest Press Machine', equipment: 'Chest Press Machine', difficulty: 'Beginner', reason: 'Guided path reduces stabilizer demand for beginners or fatigue' }
    ]
  },
  {
    name: 'Dumbbell Bench Press',
    muscleGroup: 'Chest',
    targetMuscle: 'Pectoralis Major',
    secondaryMuscles: ['Anterior Deltoids', 'Triceps'],
    equipment: 'Dumbbells & Flat Bench',
    sets: 3,
    reps: '10-12',
    rest: '75-90 sec',
    difficulty: 'Beginner',
    instructions: 'Press dumbbells from chest level with elbows angled ~45 degrees from torso; lower slowly to a comfortable stretch.',
    commonMistakes: ['Dropping dumbbells too fast', 'Over-stretching shoulders at the bottom'],
    safetyTips: ['Kick weights up with thighs when sitting back', 'Keep shoulder blades pinned to the bench'],
    contraindications: [],
    alternatives: [
      { name: 'Chest Press Machine', equipment: 'Chest Press Machine', difficulty: 'Beginner', reason: 'Fixed track is ideal when learning chest pressing' },
      { name: 'Barbell Bench Press', equipment: 'Barbell & Flat Bench', difficulty: 'Intermediate', reason: 'Allows finer progressive loading with small plates' }
    ]
  },
  {
    name: 'Incline Dumbbell Press',
    muscleGroup: 'Chest',
    targetMuscle: 'Upper Chest (Clavicular Head)',
    secondaryMuscles: ['Anterior Deltoids', 'Triceps'],
    equipment: 'Dumbbells & Incline Bench (30°)',
    sets: 3,
    reps: '10-12',
    rest: '75-90 sec',
    difficulty: 'Beginner',
    instructions: 'Set bench to 30 degrees. Press dumbbells up over upper chest and lower with a 2-second eccentric.',
    commonMistakes: ['Setting bench angle too steep (>45°), shifting load to shoulders', 'Locking elbows aggressively'],
    safetyTips: ['Keep lower back neutral against the pad', 'Stop slightly before joint lockout'],
    contraindications: ['shoulder'],
    alternatives: [
      { name: 'Incline Barbell Press', equipment: 'Barbell & Incline Bench', difficulty: 'Intermediate', reason: 'Stable bilateral bar path for upper chest strength' },
      { name: 'Chest Press Machine', equipment: 'Chest Press Machine', difficulty: 'Beginner', reason: 'Safe pressing option if shoulder stability is limited' }
    ]
  },
  {
    name: 'Chest Press Machine',
    muscleGroup: 'Chest',
    targetMuscle: 'Pectoralis Major',
    secondaryMuscles: ['Triceps', 'Anterior Deltoids'],
    equipment: 'Seated Chest Press Machine',
    sets: 3,
    reps: '10-12',
    rest: '60-75 sec',
    difficulty: 'Beginner',
    instructions: 'Adjust seat so handles align with mid-chest. Push smoothly without shrugging shoulders, then return slowly.',
    commonMistakes: ['Seat set too high causing shoulder impingement', 'Letting weight stack slam'],
    safetyTips: ['Keep head and upper back against the backrest', 'Exhale as you press forward'],
    contraindications: [],
    alternatives: [
      { name: 'Dumbbell Bench Press', equipment: 'Dumbbells & Flat Bench', difficulty: 'Beginner', reason: 'Builds stabilizer control once comfortable with pressing' },
      { name: 'Cable Chest Fly', equipment: 'Dual Cable Machine', difficulty: 'Beginner', reason: 'Constant tension chest isolation with minimal joint stress' }
    ]
  },
  {
    name: 'Cable Chest Fly',
    muscleGroup: 'Chest',
    targetMuscle: 'Pectoralis Major (Inner & Mid)',
    secondaryMuscles: ['Anterior Deltoids'],
    equipment: 'Dual Cable Machine',
    sets: 3,
    reps: '12-15',
    rest: '60 sec',
    difficulty: 'Beginner',
    instructions: 'Step forward into a staggered stance with slight elbow bend. Bring handles together in a hugging arc and squeeze chest.',
    commonMistakes: ['Turning the fly into a press', 'Over-stretching arms behind the torso'],
    safetyTips: ['Maintain a soft bend in elbows throughout', 'Use light-to-moderate weight with strict control'],
    contraindications: [],
    alternatives: [
      { name: 'Pec Deck Machine Fly', equipment: 'Pec Deck Machine', difficulty: 'Beginner', reason: 'Fixed arc makes chest isolation effortless to learn' },
      { name: 'Dumbbell Bench Press', equipment: 'Dumbbells & Flat Bench', difficulty: 'Beginner', reason: 'Compound option if cable stations are occupied' }
    ]
  },

  // ================= BACK =================
  {
    name: 'Lat Pulldown',
    muscleGroup: 'Back',
    targetMuscle: 'Latissimus Dorsi',
    secondaryMuscles: ['Biceps', 'Rhomboids', 'Rear Deltoids'],
    equipment: 'Lat Pulldown Cable Machine',
    sets: 3,
    reps: '10-12',
    rest: '75-90 sec',
    difficulty: 'Beginner',
    instructions: 'Grip bar slightly wider than shoulders, lift chest, and pull bar toward upper chest by driving elbows down.',
    commonMistakes: ['Leaning far back and using momentum', 'Pulling bar behind the neck'],
    safetyTips: ['Keep ribs down and shoulders away from ears', 'Control the return to full overhead stretch'],
    contraindications: [],
    alternatives: [
      { name: 'Assisted Pull-ups', equipment: 'Assisted Pull-up Machine', difficulty: 'Beginner', reason: 'Builds vertical pulling strength with adjustable counterweight' },
      { name: 'Single-Arm Dumbbell Row', equipment: 'Dumbbell & Bench', difficulty: 'Beginner', reason: 'Great back alternative when pulldown station is unavailable' }
    ]
  },
  {
    name: 'Assisted Pull-ups',
    muscleGroup: 'Back',
    targetMuscle: 'Latissimus Dorsi',
    secondaryMuscles: ['Biceps', 'Lower Traps', 'Core'],
    equipment: 'Assisted Pull-up Machine or Resistance Band',
    sets: 3,
    reps: '8-10',
    rest: '90 sec',
    difficulty: 'Beginner',
    instructions: 'Kneel on the assistance pad, grip handles outside shoulder width, and pull chest toward bar with controlled descent.',
    commonMistakes: ['Half reps without full arm extension', 'Swinging knees'],
    safetyTips: ['Use enough counterweight to complete clean reps without straining neck'],
    contraindications: [],
    alternatives: [
      { name: 'Lat Pulldown', equipment: 'Lat Pulldown Cable Machine', difficulty: 'Beginner', reason: 'Allows precise weight selection in small increments' },
      { name: 'Seated Cable Row', equipment: 'Seated Cable Row Machine', difficulty: 'Beginner', reason: 'Horizontal back pull if overhead pulling feels uncomfortable' }
    ]
  },
  {
    name: 'Seated Cable Row',
    muscleGroup: 'Back',
    targetMuscle: 'Mid-Back (Rhomboids & Middle Traps)',
    secondaryMuscles: ['Latissimus Dorsi', 'Biceps', 'Rear Deltoids'],
    equipment: 'Seated Cable Row Machine',
    sets: 3,
    reps: '10-12',
    rest: '75 sec',
    difficulty: 'Beginner',
    instructions: 'Sit tall with knees slightly bent. Pull handle toward lower ribs while squeezing shoulder blades together.',
    commonMistakes: ['Rounding lower back forward', 'Rocking torso back excessively'],
    safetyTips: ['Keep spine neutral and chest proud', 'Pause 1 second at peak contraction'],
    contraindications: [],
    alternatives: [
      { name: 'Chest-Supported Machine Row', equipment: 'Row Machine', difficulty: 'Beginner', reason: 'Eliminates lower-back fatigue completely' },
      { name: 'Single-Arm Dumbbell Row', equipment: 'Dumbbell & Flat Bench', difficulty: 'Beginner', reason: 'Unilateral dumbbell alternative to fix side imbalances' }
    ]
  },
  {
    name: 'Barbell Row',
    muscleGroup: 'Back',
    targetMuscle: 'Upper & Mid Back, Lats',
    secondaryMuscles: ['Erector Spinae', 'Biceps', 'Rear Deltoids'],
    equipment: 'Barbell',
    sets: 3,
    reps: '8-10',
    rest: '90-120 sec',
    difficulty: 'Intermediate',
    instructions: 'Hinge hips back to ~45 degrees with flat back. Pull bar toward lower ribs and lower under control.',
    commonMistakes: ['Rounding the lumbar spine', 'Standing too upright and shrugging'],
    safetyTips: ['Brace core before every rep', 'Avoid if experiencing acute lower-back pain'],
    contraindications: ['lower back', 'back'],
    alternatives: [
      { name: 'Seated Cable Row', equipment: 'Seated Cable Row Machine', difficulty: 'Beginner', reason: 'Reduces axial load on lower back' },
      { name: 'Single-Arm Dumbbell Row', equipment: 'Dumbbell & Bench', difficulty: 'Beginner', reason: 'Bench support protects the lower spine' }
    ]
  },
  {
    name: 'Single-Arm Dumbbell Row',
    muscleGroup: 'Back',
    targetMuscle: 'Latissimus Dorsi & Mid-Back',
    secondaryMuscles: ['Biceps', 'Rear Deltoids'],
    equipment: 'Dumbbell & Flat Bench',
    sets: 3,
    reps: '10-12 each side',
    rest: '60-75 sec',
    difficulty: 'Beginner',
    instructions: 'Brace one hand and knee on a bench, keep spine flat, and row dumbbell toward your hip pocket.',
    commonMistakes: ['Twisting torso to heave weight up', 'Pulling straight up to the chest instead of hip'],
    safetyTips: ['Keep neck neutral looking slightly ahead of bench'],
    contraindications: [],
    alternatives: [
      { name: 'Seated Cable Row', equipment: 'Seated Cable Row Machine', difficulty: 'Beginner', reason: 'Bilateral cable option for faster session flow' },
      { name: 'Lat Pulldown', equipment: 'Lat Pulldown Cable Machine', difficulty: 'Beginner', reason: 'Vertical pull emphasis for upper lats' }
    ]
  },

  // ================= SHOULDERS =================
  {
    name: 'Dumbbell Shoulder Press',
    muscleGroup: 'Shoulders',
    targetMuscle: 'Anterior & Lateral Deltoids',
    secondaryMuscles: ['Triceps', 'Upper Traps'],
    equipment: 'Dumbbells & Upright Bench',
    sets: 3,
    reps: '8-12',
    rest: '75-90 sec',
    difficulty: 'Beginner',
    instructions: 'Sit upright with core braced, elbows slightly forward of torso, press dumbbells overhead without clanking weights.',
    commonMistakes: ['Arching lower back excessively', 'Flaring elbows straight out to the sides'],
    safetyTips: ['Keep ribcage stacked over pelvis', 'Use back-supported bench for stability'],
    contraindications: ['shoulder'],
    alternatives: [
      { name: 'Machine Shoulder Press', equipment: 'Shoulder Press Machine', difficulty: 'Beginner', reason: 'Guided path ideal for beginners or shoulder comfort' },
      { name: 'Dumbbell Lateral Raises', equipment: 'Light Dumbbells', difficulty: 'Beginner', reason: 'Targets side delts without heavy overhead compression' }
    ]
  },
  {
    name: 'Machine Shoulder Press',
    muscleGroup: 'Shoulders',
    targetMuscle: 'Anterior & Lateral Deltoids',
    secondaryMuscles: ['Triceps'],
    equipment: 'Shoulder Press Machine',
    sets: 3,
    reps: '10-12',
    rest: '75 sec',
    difficulty: 'Beginner',
    instructions: 'Adjust seat so handles sit at ear/chin level. Press upward smoothly and lower with control.',
    commonMistakes: ['Shrugging traps at the top', 'Dropping weight stack rapidly'],
    safetyTips: ['Keep head back against pad and wrists neutral'],
    contraindications: [],
    alternatives: [
      { name: 'Dumbbell Shoulder Press', equipment: 'Dumbbells & Bench', difficulty: 'Beginner', reason: 'Free-weight option when machine is occupied' },
      { name: 'Dumbbell Lateral Raises', equipment: 'Light Dumbbells', difficulty: 'Beginner', reason: 'Zero overhead stress alternative for shoulder width' }
    ]
  },
  {
    name: 'Dumbbell Lateral Raises',
    muscleGroup: 'Shoulders',
    targetMuscle: 'Lateral Deltoids',
    secondaryMuscles: ['Upper Traps'],
    equipment: 'Dumbbells',
    sets: 3,
    reps: '12-15',
    rest: '60 sec',
    difficulty: 'Beginner',
    instructions: 'Stand tall with slight elbow bend. Raise dumbbells out to the sides in the scapular plane up to shoulder height.',
    commonMistakes: ['Using too heavy weight and swinging hips', 'Raising arms higher than shoulder level with internal rotation'],
    safetyTips: ['Lead with elbows, not wrists', 'Use lighter weights with strict 2-second lowering'],
    contraindications: [],
    alternatives: [
      { name: 'Cable Lateral Raises', equipment: 'Cable Machine (Single Handle)', difficulty: 'Beginner', reason: 'Provides smooth constant tension through the whole range' },
      { name: 'Machine Shoulder Press', equipment: 'Shoulder Press Machine', difficulty: 'Beginner', reason: 'Compound shoulder option if isolation fatigues traps' }
    ]
  },
  {
    name: 'Cable Face Pulls',
    muscleGroup: 'Shoulders',
    targetMuscle: 'Rear Deltoids & External Rotators',
    secondaryMuscles: ['Rhomboids', 'Mid Traps'],
    equipment: 'Cable Machine & Rope Attachment',
    sets: 3,
    reps: '12-15',
    rest: '60 sec',
    difficulty: 'Beginner',
    instructions: 'Set pulley at eye height, grab rope with thumbs pointing back, and pull toward forehead while pulling rope ends apart.',
    commonMistakes: ['Using heavy weight and leaning backward', 'Letting elbows drop below wrists'],
    safetyTips: ['Great for shoulder health and posture—keep reps smooth and controlled'],
    contraindications: [],
    alternatives: [
      { name: 'Rear Delt Machine Fly', equipment: 'Reverse Pec Deck Machine', difficulty: 'Beginner', reason: 'Seated machine isolation for rear deltoids' },
      { name: 'Dumbbell Lateral Raises', equipment: 'Dumbbells', difficulty: 'Beginner', reason: 'Simple dumbbell delt option if rope attachment is missing' }
    ]
  },

  // ================= BICEPS =================
  {
    name: 'Dumbbell Bicep Curls',
    muscleGroup: 'Biceps',
    targetMuscle: 'Biceps Brachii',
    secondaryMuscles: ['Brachialis', 'Forearms'],
    equipment: 'Dumbbells',
    sets: 3,
    reps: '10-12',
    rest: '60 sec',
    difficulty: 'Beginner',
    instructions: 'Keep elbows pinned near your sides, curl dumbbells up with palms facing upward, squeeze at top, lower slowly.',
    commonMistakes: ['Swinging torso for momentum', 'Moving elbows far forward'],
    safetyTips: ['Control the lowering phase for 2 seconds to protect elbow tendons'],
    contraindications: ['wrist'],
    alternatives: [
      { name: 'Cable Bicep Curls', equipment: 'Cable Machine & Straight/EZ Bar', difficulty: 'Beginner', reason: 'Constant tension without wrist awkwardness' },
      { name: 'Hammer Curls', equipment: 'Dumbbells', difficulty: 'Beginner', reason: 'Neutral grip reduces wrist strain while hitting biceps & forearms' }
    ]
  },
  {
    name: 'Hammer Curls',
    muscleGroup: 'Biceps',
    targetMuscle: 'Brachialis & Biceps Brachii',
    secondaryMuscles: ['Brachioradialis (Forearms)'],
    equipment: 'Dumbbells',
    sets: 3,
    reps: '10-12',
    rest: '60 sec',
    difficulty: 'Beginner',
    instructions: 'Hold dumbbells with palms facing each other (neutral grip) and curl up while keeping elbows stationary.',
    commonMistakes: ['Rocking shoulders back', 'Cutting the bottom stretch short'],
    safetyTips: ['Wrist-friendly curl variation suitable for almost all lifters'],
    contraindications: [],
    alternatives: [
      { name: 'Cable Rope Hammer Curls', equipment: 'Cable Machine & Rope', difficulty: 'Beginner', reason: 'Smooth cable resistance for neutral-grip curls' },
      { name: 'Dumbbell Bicep Curls', equipment: 'Dumbbells', difficulty: 'Beginner', reason: 'Classic supinated curl emphasis' }
    ]
  },
  {
    name: 'Cable Bicep Curls',
    muscleGroup: 'Biceps',
    targetMuscle: 'Biceps Brachii',
    secondaryMuscles: ['Forearms'],
    equipment: 'Low Pulley Cable & EZ/Straight Bar',
    sets: 3,
    reps: '12-15',
    rest: '60 sec',
    difficulty: 'Beginner',
    instructions: 'Stand upright facing pulley, elbows tucked at sides, curl handle up smoothly and resist the cable on the way down.',
    commonMistakes: ['Stepping too close so cable hits knees', 'Leaning backward'],
    safetyTips: ['Use EZ-bar attachment if straight bar bothers wrists'],
    contraindications: [],
    alternatives: [
      { name: 'Dumbbell Bicep Curls', equipment: 'Dumbbells', difficulty: 'Beginner', reason: 'Free-weight alternative needing minimal space' },
      { name: 'Hammer Curls', equipment: 'Dumbbells', difficulty: 'Beginner', reason: 'Neutral-grip option for forearm and bicep thickness' }
    ]
  },

  // ================= TRICEPS =================
  {
    name: 'Tricep Rope Pushdowns',
    muscleGroup: 'Triceps',
    targetMuscle: 'Triceps Brachii (Lateral & Medial Heads)',
    secondaryMuscles: ['Forearms'],
    equipment: 'High Pulley Cable & Rope Attachment',
    sets: 3,
    reps: '12-15',
    rest: '60 sec',
    difficulty: 'Beginner',
    instructions: 'Keep elbows tucked at your sides, extend forearms downward and slightly flare the rope ends at full extension.',
    commonMistakes: ['Flaring elbows outward', 'Leaning body weight over the rope'],
    safetyTips: ['Keep shoulders down and back; avoid elbow snap at lockout'],
    contraindications: [],
    alternatives: [
      { name: 'Tricep Straight-Bar Pushdowns', equipment: 'Cable Machine & Straight/V-Bar', difficulty: 'Beginner', reason: 'Allows slightly heavier controlled loading' },
      { name: 'Overhead Dumbbell Tricep Extension', equipment: 'Single Dumbbell', difficulty: 'Beginner', reason: 'Dumbbell alternative when cable tower is busy' }
    ]
  },
  {
    name: 'Overhead Dumbbell Tricep Extension',
    muscleGroup: 'Triceps',
    targetMuscle: 'Triceps Long Head',
    secondaryMuscles: ['Core'],
    equipment: 'Dumbbell & Upright Bench',
    sets: 3,
    reps: '10-12',
    rest: '60-75 sec',
    difficulty: 'Beginner',
    instructions: 'Hold one dumbbell overhead with both hands, keep elbows pointing forward/up, lower behind head gently and press up.',
    commonMistakes: ['Flaring elbows wide', 'Arching lower back'],
    safetyTips: ['Start light to ensure comfortable shoulder and elbow mobility'],
    contraindications: ['shoulder'],
    alternatives: [
      { name: 'Tricep Rope Pushdowns', equipment: 'Cable Machine & Rope', difficulty: 'Beginner', reason: 'Eliminates overhead shoulder position' },
      { name: 'Machine Tricep Dip', equipment: 'Seated Dip Machine', difficulty: 'Beginner', reason: 'Guided compound triceps press' }
    ]
  },

  // ================= FOREARMS =================
  {
    name: 'Dumbbell Wrist Curls',
    muscleGroup: 'Forearms',
    targetMuscle: 'Wrist Flexors & Forearm Muscles',
    secondaryMuscles: ['Grip Strength'],
    equipment: 'Light Dumbbells & Bench',
    sets: 2,
    reps: '15-20',
    rest: '45-60 sec',
    difficulty: 'Beginner',
    instructions: 'Rest forearms along thighs or a bench with wrists just past the edge, palms up. Curl wrists upward smoothly.',
    commonMistakes: ['Using weights that are too heavy', 'Bouncing wrists rapidly'],
    safetyTips: ['Use light dumbbells and full pain-free range of motion'],
    contraindications: ['wrist'],
    alternatives: [
      { name: 'Farmer Carry', equipment: 'Dumbbells or Kettlebells', difficulty: 'Beginner', reason: 'Functional grip & forearm endurance without wrist flexion stress' },
      { name: 'Hammer Curls', equipment: 'Dumbbells', difficulty: 'Beginner', reason: 'Trains brachioradialis safely with neutral wrists' }
    ]
  },
  {
    name: 'Farmer Carry',
    muscleGroup: 'Forearms',
    targetMuscle: 'Forearms & Grip',
    secondaryMuscles: ['Upper Traps', 'Core'],
    equipment: 'Pair of Dumbbells',
    sets: 3,
    reps: '30-40 sec walk',
    rest: '60 sec',
    difficulty: 'Beginner',
    instructions: 'Hold a pair of dumbbells at your sides with tall posture, shoulders packed down, and walk steadily with controlled steps.',
    commonMistakes: ['Letting shoulders round forward', 'Rushing steps'],
    safetyTips: ['Brace core and keep weights from banging against legs'],
    contraindications: [],
    alternatives: [
      { name: 'Dumbbell Wrist Curls', equipment: 'Light Dumbbells & Bench', difficulty: 'Beginner', reason: 'Stationary forearm isolation when gym floor space is tight' },
      { name: 'Hammer Curls', equipment: 'Dumbbells', difficulty: 'Beginner', reason: 'Trains forearm thickness alongside biceps' }
    ]
  },

  // ================= QUADS =================
  {
    name: 'Leg Press',
    muscleGroup: 'Quads',
    targetMuscle: 'Quadriceps',
    secondaryMuscles: ['Glutes', 'Hamstrings'],
    equipment: '45° Leg Press Machine',
    sets: 3,
    reps: '10-12',
    rest: '90 sec',
    difficulty: 'Beginner',
    instructions: 'Place feet shoulder-width apart mid-sled. Lower sled until knees reach ~90° without hips lifting, then press through mid-foot.',
    commonMistakes: ['Locking knees hard at the top', 'Letting lower back curl off the pad at bottom'],
    safetyTips: ['Always keep safety catches engaged properly', 'Keep knees tracking in line with toes'],
    contraindications: [],
    alternatives: [
      { name: 'Goblet Squat', equipment: 'Single Dumbbell', difficulty: 'Beginner', reason: 'Great free-weight squat pattern teaching upright torso' },
      { name: 'Dumbbell Squat', equipment: 'Pair of Dumbbells', difficulty: 'Beginner', reason: 'Accessible squat alternative using dumbbells at your sides' }
    ]
  },
  {
    name: 'Barbell Back Squat',
    muscleGroup: 'Quads',
    targetMuscle: 'Quadriceps & Glutes',
    secondaryMuscles: ['Hamstrings', 'Core', 'Lower Back'],
    equipment: 'Barbell & Squat Rack',
    sets: 3,
    reps: '6-10',
    rest: '120 sec',
    difficulty: 'Intermediate',
    instructions: 'Set bar across upper traps, brace core, sit hips back and down until thighs are parallel, then drive up evenly.',
    commonMistakes: ['Knees caving inward', 'Heels lifting off the floor', 'Forward collapse of chest'],
    safetyTips: ['Always set rack safety bars', 'Beginners should master Goblet Squat or Leg Press first'],
    contraindications: ['knee', 'lower back', 'back'],
    alternatives: [
      { name: 'Leg Press', equipment: 'Leg Press Machine', difficulty: 'Beginner', reason: 'Supported back reduces spinal load while building quad strength' },
      { name: 'Goblet Squat', equipment: 'Dumbbell', difficulty: 'Beginner', reason: 'Teaches proper squat depth and posture safely' }
    ]
  },
  {
    name: 'Goblet Squat',
    muscleGroup: 'Quads',
    targetMuscle: 'Quadriceps',
    secondaryMuscles: ['Glutes', 'Core'],
    equipment: 'Dumbbell or Kettlebell',
    sets: 3,
    reps: '10-12',
    rest: '75 sec',
    difficulty: 'Beginner',
    instructions: 'Hold one dumbbell vertically against your chest, feet slightly wider than shoulders, squat down between knees and stand tall.',
    commonMistakes: ['Rounding upper back', 'Collapsing knees inward'],
    safetyTips: ['Ideal beginner squat—front counterweight naturally improves posture'],
    contraindications: [],
    alternatives: [
      { name: 'Leg Press', equipment: 'Leg Press Machine', difficulty: 'Beginner', reason: 'Machine option for higher quad focus with back support' },
      { name: 'Leg Extensions', equipment: 'Leg Extension Machine', difficulty: 'Beginner', reason: 'Low-fatigue quad isolation if hips or back feel tight' }
    ]
  },
  {
    name: 'Leg Extensions',
    muscleGroup: 'Quads',
    targetMuscle: 'Quadriceps (Rectus Femoris & Vastus)',
    secondaryMuscles: [],
    equipment: 'Leg Extension Machine',
    sets: 3,
    reps: '12-15',
    rest: '60 sec',
    difficulty: 'Beginner',
    instructions: 'Align knee joint with machine pivot, extend legs smoothly to full contraction, pause briefly, and lower slowly.',
    commonMistakes: ['Swinging legs fast with momentum', 'Pad resting too high on shins'],
    safetyTips: ['Use moderate weight if knees feel sensitive; stop if sharp joint pain occurs'],
    contraindications: ['knee'],
    alternatives: [
      { name: 'Leg Press', equipment: 'Leg Press Machine', difficulty: 'Beginner', reason: 'Closed-chain compound movement often gentler on sensitive knees' },
      { name: 'Goblet Squat', equipment: 'Dumbbell', difficulty: 'Beginner', reason: 'Functional quad training with dumbbell only' }
    ]
  },

  // ================= HAMSTRINGS =================
  {
    name: 'Romanian Deadlift',
    muscleGroup: 'Hamstrings',
    targetMuscle: 'Hamstrings & Glutes',
    secondaryMuscles: ['Erector Spinae', 'Forearms'],
    equipment: 'Barbell or Dumbbells',
    sets: 3,
    reps: '8-10',
    rest: '90 sec',
    difficulty: 'Intermediate',
    instructions: 'With soft knee bend, push hips straight back keeping weights close to thighs until a deep hamstring stretch is felt, then drive hips forward.',
    commonMistakes: ['Rounding lower back to reach lower', 'Bending knees into a squat'],
    safetyTips: ['Stop lowering the moment hips stop moving backward', 'Start with dumbbells to learn hip-hinge mechanics'],
    contraindications: ['lower back', 'back'],
    alternatives: [
      { name: 'Seated or Lying Leg Curls', equipment: 'Leg Curl Machine', difficulty: 'Beginner', reason: 'Direct hamstring isolation with zero lower-back stress' },
      { name: 'Dumbbell Hip Thrust', equipment: 'Dumbbell & Bench', difficulty: 'Beginner', reason: 'Posterior chain focus with minimal spinal shear' }
    ]
  },
  {
    name: 'Seated or Lying Leg Curls',
    muscleGroup: 'Hamstrings',
    targetMuscle: 'Hamstrings',
    secondaryMuscles: ['Calves'],
    equipment: 'Leg Curl Machine',
    sets: 3,
    reps: '10-12',
    rest: '60-75 sec',
    difficulty: 'Beginner',
    instructions: 'Align knees with machine axis, curl pad toward glutes smoothly, squeeze hamstrings, and return in 2 seconds.',
    commonMistakes: ['Lifting hips off the pad', 'Jerking the weight stack'],
    safetyTips: ['Keep toes lightly flexed and hips pressed into the pad'],
    contraindications: [],
    alternatives: [
      { name: 'Romanian Deadlift', equipment: 'Dumbbells or Barbell', difficulty: 'Intermediate', reason: 'Free-weight hinge if leg curl machine is unavailable' },
      { name: 'Dumbbell Hip Thrust', equipment: 'Dumbbell & Bench', difficulty: 'Beginner', reason: 'Trains glutes and hamstrings together with a bench' }
    ]
  },

  // ================= GLUTES =================
  {
    name: 'Dumbbell Hip Thrust',
    muscleGroup: 'Glutes',
    targetMuscle: 'Gluteus Maximus',
    secondaryMuscles: ['Hamstrings', 'Core'],
    equipment: 'Dumbbell & Flat Bench',
    sets: 3,
    reps: '10-12',
    rest: '75 sec',
    difficulty: 'Beginner',
    instructions: 'Rest upper back against bench edge, place dumbbell across hip crease, drive through heels until torso is parallel to floor, squeeze glutes.',
    commonMistakes: ['Overarching lower back at top', 'Feet placed too far or too close'],
    safetyTips: ['Keep chin tucked slightly and shins vertical at top position'],
    contraindications: [],
    alternatives: [
      { name: 'Glute Kickback Machine / Cable', equipment: 'Cable Machine & Ankle Strap', difficulty: 'Beginner', reason: 'Easy standing glute isolation' },
      { name: 'Leg Press (High Foot Placement)', equipment: 'Leg Press Machine', difficulty: 'Beginner', reason: 'Higher foot placement shifts emphasis toward glutes' }
    ]
  },
  {
    name: 'Walking Dumbbell Lunges',
    muscleGroup: 'Glutes',
    targetMuscle: 'Glutes & Quadriceps',
    secondaryMuscles: ['Hamstrings', 'Core', 'Calves'],
    equipment: 'Dumbbells',
    sets: 3,
    reps: '10 each leg',
    rest: '75 sec',
    difficulty: 'Intermediate',
    instructions: 'Step forward into a controlled lunge until back knee hovers near floor, push through front heel into next step.',
    commonMistakes: ['Taking too short of a step', 'Front knee collapsing inward'],
    safetyTips: ['Use bodyweight first if balance is still developing'],
    contraindications: ['knee'],
    alternatives: [
      { name: 'Dumbbell Hip Thrust', equipment: 'Dumbbell & Bench', difficulty: 'Beginner', reason: 'Knee-friendly glute builder with no balance demand' },
      { name: 'Leg Press', equipment: 'Leg Press Machine', difficulty: 'Beginner', reason: 'Stable bilateral lower-body alternative' }
    ]
  },

  // ================= CALVES =================
  {
    name: 'Standing Calf Raises',
    muscleGroup: 'Calves',
    targetMuscle: 'Gastrocnemius',
    secondaryMuscles: ['Soleus'],
    equipment: 'Calf Raise Machine or Dumbbells & Step',
    sets: 3,
    reps: '12-15',
    rest: '45-60 sec',
    difficulty: 'Beginner',
    instructions: 'Place balls of feet on edge, lower heels for a full 2-second stretch, press up high onto toes and pause 1 second.',
    commonMistakes: ['Bouncing quickly through half reps', 'Bending knees'],
    safetyTips: ['Full stretch and pause at the top make light weights very effective'],
    contraindications: [],
    alternatives: [
      { name: 'Seated Calf Raises', equipment: 'Seated Calf Machine', difficulty: 'Beginner', reason: 'Targets soleus and reduces lower-back load' },
      { name: 'Leg Press Calf Press', equipment: 'Leg Press Machine', difficulty: 'Beginner', reason: 'Convenient calf raise right after Leg Press' }
    ]
  },
  {
    name: 'Seated Calf Raises',
    muscleGroup: 'Calves',
    targetMuscle: 'Soleus',
    secondaryMuscles: ['Gastrocnemius'],
    equipment: 'Seated Calf Raise Machine',
    sets: 3,
    reps: '12-15',
    rest: '45-60 sec',
    difficulty: 'Beginner',
    instructions: 'Sit with pad over lower thighs, lower heels fully for a stretch, then raise heels cleanly.',
    commonMistakes: ['Rushing repetitions', 'Using momentum'],
    safetyTips: ['Control both bottom stretch and top squeeze'],
    contraindications: [],
    alternatives: [
      { name: 'Standing Calf Raises', equipment: 'Calf Raise Machine / Step', difficulty: 'Beginner', reason: 'Standing alternative requiring no dedicated seated machine' }
    ]
  },

  // ================= ABS AND CORE =================
  {
    name: 'Cable Crunches',
    muscleGroup: 'Abs and Core',
    targetMuscle: 'Rectus Abdominis',
    secondaryMuscles: ['Obliques'],
    equipment: 'High Pulley Cable & Rope Attachment',
    sets: 3,
    reps: '12-15',
    rest: '60 sec',
    difficulty: 'Beginner',
    instructions: 'Kneel below high pulley, hold rope near temples, and curl ribcage down toward pelvis while keeping hips stationary.',
    commonMistakes: ['Sitting back onto heels instead of flexing the spine', 'Pulling with arms'],
    safetyTips: ['Focus on rounding the upper/mid torso smoothly'],
    contraindications: [],
    alternatives: [
      { name: 'Plank Hold', equipment: 'Exercise Mat', difficulty: 'Beginner', reason: 'Isometric core stability with zero spine flexion' },
      { name: 'Hanging / Captain Chair Knee Raises', equipment: 'Captain Chair / Pull-up Bar', difficulty: 'Beginner', reason: 'Great lower-ab focus if rope station is busy' }
    ]
  },
  {
    name: 'Plank Hold',
    muscleGroup: 'Abs and Core',
    targetMuscle: 'Transverse Abdominis & Deep Core',
    secondaryMuscles: ['Shoulders', 'Glutes'],
    equipment: 'Exercise Mat',
    sets: 3,
    reps: '30-45 sec',
    rest: '45-60 sec',
    difficulty: 'Beginner',
    instructions: 'Support body on forearms and toes, squeeze glutes and brace abs so body forms a straight line from head to heels.',
    commonMistakes: ['Letting hips sag downward', 'Raising hips too high'],
    safetyTips: ['Stop the set as soon as lower back begins to sag'],
    contraindications: [],
    alternatives: [
      { name: 'Cable Crunches', equipment: 'Cable Machine & Rope', difficulty: 'Beginner', reason: 'Loaded dynamic ab flexion for progressive overload' },
      { name: 'Dead Bug', equipment: 'Exercise Mat', difficulty: 'Beginner', reason: 'Back-friendly core drill on the floor' }
    ]
  },
  {
    name: 'Hanging / Captain Chair Knee Raises',
    muscleGroup: 'Abs and Core',
    targetMuscle: 'Lower Rectus Abdominis & Hip Flexors',
    secondaryMuscles: ['Obliques', 'Forearms'],
    equipment: 'Captain Chair or Pull-up Bar',
    sets: 3,
    reps: '10-12',
    rest: '60 sec',
    difficulty: 'Beginner',
    instructions: 'Support forearms on pads, brace core, and curl knees smoothly up toward chest without swinging.',
    commonMistakes: ['Swinging legs with momentum', 'Only lifting thighs halfway without tilting pelvis'],
    safetyTips: ['Use Captain Chair back pad for zero grip fatigue'],
    contraindications: [],
    alternatives: [
      { name: 'Plank Hold', equipment: 'Exercise Mat', difficulty: 'Beginner', reason: 'Floor core stability option with no equipment needed' },
      { name: 'Cable Crunches', equipment: 'Cable Machine & Rope', difficulty: 'Beginner', reason: 'Kneeling cable alternative' }
    ]
  }
];

const DEFAULT_ONBOARDING_CONFIG = {
  completed: false,
  gymSituation: 'new', // 'new' | 'returning' | 'regular'
  experienceLevel: 'Beginner', // 'Beginner' | 'Intermediate' | 'Advanced'
  breakDuration: '1-3m', // '<2w' | '2-4w' | '1-3m' | '3-6m' | '6m+'
  previousExperience: '',
  comfortableEquipment: ['Machines', 'Dumbbells', 'Cables'],
  currentSplit: 'Auto', // 'Bro Split' | 'PPL' | 'Upper / Lower' | 'Full Body' | 'Arnold Split' | 'PPL + Upper Lower' | 'Custom Split' | 'Auto'
  customSplitDays: {
    Monday: 'Chest & Triceps',
    Tuesday: 'Back & Biceps',
    Wednesday: 'Rest',
    Thursday: 'Shoulders & Abs',
    Friday: 'Legs',
    Saturday: 'Full Body / Conditioning',
    Sunday: 'Rest'
  },
  daysPerWeek: 4,
  sessionDuration: 60,
  fitnessGoal: '',
  limitations: '',
  dismissedSplitRecommendation: null,
  updatedAt: null
};

const EXERCISE_IMAGE_MAP = {
  'Barbell Bench Press': 'Barbell_Bench_Press_-_Medium_Grip',
  'Dumbbell Bench Press': 'Dumbbell_Bench_Press',
  'Incline Dumbbell Press': 'Incline_Dumbbell_Press',
  'Chest Press Machine': 'Leverage_Chest_Press',
  'Cable Chest Fly': 'Cable_Crossover',
  'Lat Pulldown': 'Close-Grip_Front_Lat_Pulldown',
  'Assisted Pull-ups': 'Band_Assisted_Pull-Up',
  'Seated Cable Row': 'Seated_Cable_Rows',
  'Barbell Row': 'Bent_Over_Barbell_Row',
  'Single-Arm Dumbbell Row': 'One-Arm_Dumbbell_Row',
  'Dumbbell Shoulder Press': 'Dumbbell_Shoulder_Press',
  'Machine Shoulder Press': 'Leverage_Shoulder_Press',
  'Dumbbell Lateral Raises': 'Side_Lateral_Raise',
  'Cable Face Pulls': 'Face_Pull',
  'Dumbbell Bicep Curls': 'Dumbbell_Bicep_Curl',
  'Hammer Curls': 'Hammer_Curls',
  'Cable Bicep Curls': 'High_Cable_Curls',
  'Tricep Rope Pushdowns': 'Triceps_Pushdown_-_Rope_Attachment',
  'Overhead Dumbbell Tricep Extension': 'Dumbbell_One-Arm_Triceps_Extension',
  'Dumbbell Wrist Curls': 'Palms-Up_Dumbbell_Wrist_Curl_Over_A_Bench',
  'Farmer Carry': 'Farmers_Walk',
  'Leg Press': 'Leg_Press',
  'Barbell Back Squat': 'Barbell_Full_Squat',
  'Goblet Squat': 'Goblet_Squat',
  'Leg Extensions': 'Leg_Extensions',
  'Romanian Deadlift': 'Romanian_Deadlift',
  'Seated or Lying Leg Curls': 'Seated_Leg_Curl',
  'Dumbbell Hip Thrust': 'Barbell_Hip_Thrust',
  'Walking Dumbbell Lunges': 'Dumbbell_Lunges',
  'Standing Calf Raises': 'Standing_Calf_Raises',
  'Seated Calf Raises': 'Seated_Calf_Raise',
  'Cable Crunches': 'Cable_Crunch',
  'Plank Hold': 'Plank',
  'Hanging / Captain Chair Knee Raises': 'Hanging_Leg_Raise',
  'Incline Barbell Press': 'Barbell_Incline_Bench_Press_-_Medium_Grip',
  'Pec Deck Machine Fly': 'Butterfly',
  'Chest-Supported Machine Row': 'Leverage_Iso_Row',
  'Cable Lateral Raises': 'Cable_Seated_Lateral_Raise',
  'Rear Delt Machine Fly': 'Cable_Rear_Delt_Fly',
  'Cable Rope Hammer Curls': 'Cable_Hammer_Curls_-_Rope_Attachment',
  'Tricep Straight-Bar Pushdowns': 'Triceps_Pushdown',
  'Machine Tricep Dip': 'Dips_-_Triceps_Version',
  'Dumbbell Squat': 'Dumbbell_Squat',
  'Glute Kickback Machine / Cable': 'One-Legged_Cable_Kickback',
  'Leg Press (High Foot Placement)': 'Leg_Press',
  'Leg Press Calf Press': 'Calf_Press_On_The_Leg_Press_Machine',
  'Dead Bug': 'Dead_Bug'
};

const EXERCISE_ALIASES = {
  'bench press': 'Barbell Bench Press',
  'squat': 'Barbell Back Squat',
  'squats': 'Barbell Back Squat',
  'barbell squat': 'Barbell Back Squat',
  'dumbbell goblet squat': 'Goblet Squat',
  'pull-ups': 'Assisted Pull-ups',
  'pull ups': 'Assisted Pull-ups',
  'assisted pull-up': 'Assisted Pull-ups',
  'tricep pushdowns': 'Tricep Rope Pushdowns',
  'cable triceps pushdown': 'Tricep Rope Pushdowns',
  'triceps pushdown': 'Tricep Rope Pushdowns',
  'dumbbell triceps extension': 'Overhead Dumbbell Tricep Extension',
  'shoulder press': 'Dumbbell Shoulder Press',
  'lateral raises': 'Dumbbell Lateral Raises',
  'bicep curls': 'Dumbbell Bicep Curls',
  'leg curls': 'Seated or Lying Leg Curls',
  'calf raises': 'Standing Calf Raises',
  'hip thrust': 'Dumbbell Hip Thrust',
  'face pulls': 'Cable Face Pulls'
};

const toExerciseId = (name = '') =>
  String(name)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_|_$/g, '');

const resolveExerciseName = (nameOrId = '') => {
  const raw = String(nameOrId || '').trim();
  if (!raw) return '';
  const lower = raw.toLowerCase();
  const byLib = EXERCISE_LIBRARY.find(
    (e) => e.name.toLowerCase() === lower || toExerciseId(e.name) === lower
  );
  if (byLib) return byLib.name;
  if (EXERCISE_ALIASES[lower]) return EXERCISE_ALIASES[lower];
  return raw;
};

const getExerciseMedia = (exerciseOrName) => {
  const rawName = typeof exerciseOrName === 'object' ? exerciseOrName?.name || exerciseOrName?.id : exerciseOrName;
  const resolved = resolveExerciseName(rawName);
  const folder = EXERCISE_IMAGE_MAP[resolved] || EXERCISE_IMAGE_MAP[rawName];
  if (!folder) {
    return {
      hasVerifiedMedia: false,
      primaryImage: null,
      secondaryImage: null,
      frames: []
    };
  }
  const primaryImage = `/images/exercises/${folder}/0.jpg`;
  const secondaryImage = `/images/exercises/${folder}/1.jpg`;
  return {
    hasVerifiedMedia: true,
    primaryImage,
    secondaryImage,
    frames: [primaryImage, secondaryImage]
  };
};

const getByName = (name) => EXERCISE_LIBRARY.find((e) => e.name === resolveExerciseName(name)) || EXERCISE_LIBRARY[0];

const isExerciseSafeForUser = (exercise, limitationsText = '', experienceLevel = 'Beginner') => {
  const lim = (limitationsText || '').toLowerCase();
  if (lim && Array.isArray(exercise.contraindications)) {
    for (const contra of exercise.contraindications) {
      if (lim.includes(contra)) return false;
    }
  }
  if (experienceLevel === 'Beginner' && exercise.difficulty === 'Advanced') return false;
  return true;
};

const pickSafeExercise = (preferredName, limitationsText = '', experienceLevel = 'Beginner') => {
  const base = getByName(preferredName);
  if (isExerciseSafeForUser(base, limitationsText, experienceLevel)) {
    return base;
  }
  for (const alt of base.alternatives || []) {
    const candidate = EXERCISE_LIBRARY.find((e) => e.name === alt.name);
    if (candidate && isExerciseSafeForUser(candidate, limitationsText, experienceLevel)) {
      return {
        ...candidate,
        substitutedNote: `Adapted from ${base.name} based on your safety & limitation notes.`
      };
    }
  }
  return base;
};

const buildSessionExercise = (preferredName, opts = {}) => {
  const {
    limitations = '',
    experienceLevel = 'Beginner',
    setsOverride = null,
    repsOverride = null,
    restOverride = null,
    whyIncluded = ''
  } = opts;
  const ex = pickSafeExercise(preferredName, limitations, experienceLevel);
  return {
    ...ex,
    id: ex.id || toExerciseId(ex.name),
    media: getExerciseMedia(ex.name),
    sets: setsOverride ?? ex.sets,
    reps: repsOverride ?? ex.reps,
    rest: restOverride ?? ex.rest,
    whyIncluded: whyIncluded || ex.substitutedNote || ''
  };
};

const SPLIT_TEMPLATES = {
  'Full Body': {
    2: ['Full Body A', 'Rest', 'Rest', 'Full Body B', 'Rest', 'Rest', 'Rest'],
    3: ['Full Body A', 'Rest', 'Full Body B', 'Rest', 'Full Body C', 'Rest', 'Rest'],
    4: ['Full Body A', 'Rest', 'Full Body B', 'Rest', 'Full Body C', 'Full Body Conditioning', 'Rest']
  },
  'Upper / Lower': {
    3: ['Upper Body', 'Rest', 'Lower Body', 'Rest', 'Full Body', 'Rest', 'Rest'],
    4: ['Upper Body A', 'Lower Body A', 'Rest', 'Upper Body B', 'Lower Body B', 'Rest', 'Rest'],
    5: ['Upper Body A', 'Lower Body A', 'Rest', 'Upper Body B', 'Lower Body B', 'Arms & Core', 'Rest']
  },
  'PPL': {
    3: ['Push', 'Rest', 'Pull', 'Rest', 'Legs', 'Rest', 'Rest'],
    4: ['Push', 'Pull', 'Rest', 'Legs', 'Upper Mix', 'Rest', 'Rest'],
    5: ['Push', 'Pull', 'Legs', 'Rest', 'Push', 'Pull', 'Rest'],
    6: ['Push', 'Pull', 'Legs', 'Push', 'Pull', 'Legs', 'Rest']
  },
  'Bro Split': {
    4: ['Chest & Triceps', 'Back & Biceps', 'Rest', 'Shoulders & Core', 'Legs', 'Rest', 'Rest'],
    5: ['Chest', 'Back', 'Shoulders', 'Legs', 'Arms & Core', 'Rest', 'Rest'],
    6: ['Chest', 'Back', 'Shoulders', 'Legs', 'Arms & Forearms', 'Core & Conditioning', 'Rest']
  },
  'Arnold Split': {
    4: ['Chest & Back', 'Shoulders & Arms', 'Rest', 'Legs', 'Chest & Back', 'Rest', 'Rest'],
    5: ['Chest & Back', 'Shoulders & Arms', 'Legs', 'Rest', 'Chest & Back', 'Shoulders & Arms', 'Rest'],
    6: ['Chest & Back', 'Shoulders & Arms', 'Legs', 'Chest & Back', 'Shoulders & Arms', 'Legs', 'Rest']
  },
  'PPL + Upper Lower': {
    5: ['Push', 'Pull', 'Legs', 'Rest', 'Upper Body A', 'Lower Body A', 'Rest'],
    6: ['Push', 'Pull', 'Legs', 'Upper Body A', 'Lower Body A', 'Arms & Core', 'Rest']
  }
};

const LEVEL_EXERCISE_LIMITS = {
  Beginner: { min: 3, max: 6 },
  Intermediate: { min: 6, max: 7 },
  Advanced: { min: 7, max: 8 }
};

const getExerciseCountBounds = (experienceLevel = 'Beginner') => {
  if (experienceLevel === 'Advanced') return LEVEL_EXERCISE_LIMITS.Advanced;
  if (experienceLevel === 'Intermediate') return LEVEL_EXERCISE_LIMITS.Intermediate;
  return LEVEL_EXERCISE_LIMITS.Beginner;
};

const getTargetExerciseCount = ({ experienceLevel = 'Beginner', sessionDuration = 60, gymSituation = 'regular', highSoreness = false }) => {
  const effectiveLevel = gymSituation === 'new' ? 'Beginner' : experienceLevel;
  const { min, max } = getExerciseCountBounds(effectiveLevel);

  if (highSoreness) return min;

  if (effectiveLevel === 'Beginner') {
    if (gymSituation === 'new') {
      return Math.min(max, Math.max(min, sessionDuration <= 40 ? 3 : 4));
    }
    const raw = sessionDuration <= 40 ? 3 : sessionDuration <= 55 ? 4 : sessionDuration <= 75 ? 5 : 6;
    return Math.min(max, Math.max(min, raw));
  }

  if (effectiveLevel === 'Intermediate') {
    return sessionDuration >= 60 ? max : min;
  }

  // Advanced (7–8)
  return sessionDuration >= 60 ? max : min;
};

const SPLIT_COMPLEMENT_GROUPS = {
  Push: ['Chest', 'Shoulders', 'Triceps'],
  Pull: ['Back', 'Biceps', 'Forearms'],
  Legs: ['Quads', 'Hamstrings', 'Glutes', 'Calves', 'Abs and Core'],
  Upper: ['Chest', 'Back', 'Shoulders', 'Biceps', 'Triceps'],
  Lower: ['Quads', 'Hamstrings', 'Glutes', 'Calves', 'Abs and Core'],
  Chest: ['Chest', 'Triceps', 'Shoulders', 'Abs and Core'],
  Back: ['Back', 'Biceps', 'Forearms', 'Abs and Core'],
  Shoulders: ['Shoulders', 'Triceps', 'Biceps', 'Abs and Core'],
  Arms: ['Biceps', 'Triceps', 'Forearms', 'Abs and Core'],
  Core: ['Abs and Core', 'Forearms', 'Glutes'],
  Full: ['Chest', 'Back', 'Quads', 'Shoulders', 'Hamstrings', 'Glutes', 'Biceps', 'Triceps', 'Abs and Core']
};

const getComplementaryMuscleGroups = (dayLabel = '') => {
  const l = dayLabel.toLowerCase();
  if (l.includes('push')) return SPLIT_COMPLEMENT_GROUPS.Push;
  if (l.includes('pull')) return SPLIT_COMPLEMENT_GROUPS.Pull;
  if (l.includes('leg')) return SPLIT_COMPLEMENT_GROUPS.Legs;
  if (l.includes('upper')) return SPLIT_COMPLEMENT_GROUPS.Upper;
  if (l.includes('lower')) return SPLIT_COMPLEMENT_GROUPS.Lower;
  if (l.includes('chest') && l.includes('back')) return ['Chest', 'Back', 'Abs and Core'];
  if (l.includes('chest')) return SPLIT_COMPLEMENT_GROUPS.Chest;
  if (l.includes('back')) return SPLIT_COMPLEMENT_GROUPS.Back;
  if (l.includes('shoulder') && l.includes('arm')) return ['Shoulders', 'Biceps', 'Triceps', 'Forearms'];
  if (l.includes('shoulder')) return SPLIT_COMPLEMENT_GROUPS.Shoulders;
  if (l.includes('arm')) return SPLIT_COMPLEMENT_GROUPS.Arms;
  if (l.includes('core') || l.includes('conditioning')) return SPLIT_COMPLEMENT_GROUPS.Core;
  return SPLIT_COMPLEMENT_GROUPS.Full;
};

const MUSCLE_GROUP_EXERCISE_MAP = {
  'Full Body A': ['Chest Press Machine', 'Lat Pulldown', 'Leg Press', 'Dumbbell Lateral Raises', 'Plank Hold', 'Seated or Lying Leg Curls', 'Tricep Rope Pushdowns', 'Dumbbell Bicep Curls'],
  'Full Body B': ['Dumbbell Bench Press', 'Seated Cable Row', 'Goblet Squat', 'Seated or Lying Leg Curls', 'Cable Crunches', 'Machine Shoulder Press', 'Hammer Curls', 'Standing Calf Raises'],
  'Full Body C': ['Incline Dumbbell Press', 'Single-Arm Dumbbell Row', 'Dumbbell Hip Thrust', 'Machine Shoulder Press', 'Hammer Curls', 'Leg Extensions', 'Tricep Rope Pushdowns', 'Plank Hold'],
  'Full Body': ['Dumbbell Bench Press', 'Lat Pulldown', 'Leg Press', 'Dumbbell Shoulder Press', 'Plank Hold', 'Seated or Lying Leg Curls', 'Dumbbell Bicep Curls', 'Tricep Rope Pushdowns'],
  'Full Body Conditioning': ['Goblet Squat', 'Assisted Pull-ups', 'Cable Chest Fly', 'Farmer Carry', 'Hanging / Captain Chair Knee Raises', 'Dumbbell Lateral Raises', 'Dumbbell Hip Thrust', 'Plank Hold'],
  'Upper Body': ['Dumbbell Bench Press', 'Lat Pulldown', 'Seated Cable Row', 'Machine Shoulder Press', 'Dumbbell Bicep Curls', 'Tricep Rope Pushdowns', 'Cable Face Pulls', 'Cable Chest Fly'],
  'Upper Body A': ['Barbell Bench Press', 'Lat Pulldown', 'Seated Cable Row', 'Dumbbell Shoulder Press', 'Dumbbell Bicep Curls', 'Tricep Rope Pushdowns', 'Cable Face Pulls', 'Dumbbell Lateral Raises'],
  'Upper Body B': ['Incline Dumbbell Press', 'Assisted Pull-ups', 'Single-Arm Dumbbell Row', 'Dumbbell Lateral Raises', 'Hammer Curls', 'Overhead Dumbbell Tricep Extension', 'Cable Chest Fly', 'Cable Face Pulls'],
  'Lower Body': ['Leg Press', 'Seated or Lying Leg Curls', 'Dumbbell Hip Thrust', 'Standing Calf Raises', 'Plank Hold', 'Goblet Squat', 'Leg Extensions', 'Cable Crunches'],
  'Lower Body A': ['Barbell Back Squat', 'Romanian Deadlift', 'Leg Extensions', 'Seated or Lying Leg Curls', 'Standing Calf Raises', 'Cable Crunches', 'Dumbbell Hip Thrust', 'Plank Hold'],
  'Lower Body B': ['Leg Press', 'Dumbbell Hip Thrust', 'Walking Dumbbell Lunges', 'Seated or Lying Leg Curls', 'Seated Calf Raises', 'Hanging / Captain Chair Knee Raises', 'Leg Extensions', 'Goblet Squat'],
  'Push': ['Barbell Bench Press', 'Incline Dumbbell Press', 'Cable Chest Fly', 'Dumbbell Shoulder Press', 'Dumbbell Lateral Raises', 'Tricep Rope Pushdowns', 'Overhead Dumbbell Tricep Extension', 'Chest Press Machine'],
  'Pull': ['Lat Pulldown', 'Seated Cable Row', 'Barbell Row', 'Single-Arm Dumbbell Row', 'Cable Face Pulls', 'Dumbbell Bicep Curls', 'Hammer Curls', 'Farmer Carry'],
  'Legs': ['Leg Press', 'Barbell Back Squat', 'Romanian Deadlift', 'Leg Extensions', 'Seated or Lying Leg Curls', 'Dumbbell Hip Thrust', 'Standing Calf Raises', 'Cable Crunches'],
  'Upper Mix': ['Incline Dumbbell Press', 'Lat Pulldown', 'Seated Cable Row', 'Dumbbell Lateral Raises', 'Cable Face Pulls', 'Cable Bicep Curls', 'Tricep Rope Pushdowns', 'Cable Chest Fly'],
  'Chest & Triceps': ['Barbell Bench Press', 'Incline Dumbbell Press', 'Chest Press Machine', 'Cable Chest Fly', 'Tricep Rope Pushdowns', 'Overhead Dumbbell Tricep Extension', 'Dumbbell Bench Press', 'Plank Hold'],
  'Back & Biceps': ['Lat Pulldown', 'Seated Cable Row', 'Barbell Row', 'Single-Arm Dumbbell Row', 'Cable Face Pulls', 'Dumbbell Bicep Curls', 'Hammer Curls', 'Cable Bicep Curls'],
  'Shoulders & Core': ['Dumbbell Shoulder Press', 'Machine Shoulder Press', 'Dumbbell Lateral Raises', 'Cable Face Pulls', 'Cable Crunches', 'Plank Hold', 'Hanging / Captain Chair Knee Raises', 'Farmer Carry'],
  'Chest': ['Barbell Bench Press', 'Dumbbell Bench Press', 'Incline Dumbbell Press', 'Chest Press Machine', 'Cable Chest Fly', 'Tricep Rope Pushdowns', 'Dumbbell Shoulder Press', 'Plank Hold'],
  'Back': ['Lat Pulldown', 'Assisted Pull-ups', 'Seated Cable Row', 'Barbell Row', 'Single-Arm Dumbbell Row', 'Cable Face Pulls', 'Dumbbell Bicep Curls', 'Hammer Curls'],
  'Shoulders': ['Dumbbell Shoulder Press', 'Machine Shoulder Press', 'Dumbbell Lateral Raises', 'Cable Face Pulls', 'Cable Crunches', 'Tricep Rope Pushdowns', 'Farmer Carry', 'Plank Hold'],
  'Arms & Core': ['Dumbbell Bicep Curls', 'Hammer Curls', 'Cable Bicep Curls', 'Tricep Rope Pushdowns', 'Overhead Dumbbell Tricep Extension', 'Farmer Carry', 'Cable Crunches', 'Plank Hold'],
  'Arms & Forearms': ['Dumbbell Bicep Curls', 'Cable Bicep Curls', 'Hammer Curls', 'Tricep Rope Pushdowns', 'Overhead Dumbbell Tricep Extension', 'Dumbbell Wrist Curls', 'Farmer Carry', 'Hanging / Captain Chair Knee Raises'],
  'Chest & Back': ['Barbell Bench Press', 'Lat Pulldown', 'Incline Dumbbell Press', 'Seated Cable Row', 'Cable Chest Fly', 'Single-Arm Dumbbell Row', 'Cable Face Pulls', 'Chest Press Machine'],
  'Shoulders & Arms': ['Dumbbell Shoulder Press', 'Machine Shoulder Press', 'Dumbbell Lateral Raises', 'Dumbbell Bicep Curls', 'Tricep Rope Pushdowns', 'Hammer Curls', 'Overhead Dumbbell Tricep Extension', 'Cable Face Pulls'],
  'Core & Conditioning': ['Farmer Carry', 'Cable Crunches', 'Plank Hold', 'Hanging / Captain Chair Knee Raises', 'Goblet Squat', 'Dumbbell Hip Thrust', 'Standing Calf Raises', 'Dumbbell Lateral Raises']
};

export const workoutPlannerService = {
  DAY_ORDER,
  SHORT_DAYS,
  MUSCLE_GROUPS,
  LEVEL_EXERCISE_LIMITS,
  DEFAULT_ONBOARDING_CONFIG,

  getExerciseCountBounds,

  validateSessionExercises: ({
    exercises = [],
    dayLabel = 'Full Body',
    experienceLevel = 'Beginner',
    sessionDuration = 60,
    gymSituation = 'regular',
    highSoreness = false,
    limitations = '',
    setsOverride = null,
    repsOverride = null,
    restOverride = null
  }) => {
    const effectiveLevel = gymSituation === 'new' ? 'Beginner' : experienceLevel;
    const { min, max } = getExerciseCountBounds(effectiveLevel);
    const targetCount = getTargetExerciseCount({ experienceLevel: effectiveLevel, sessionDuration, gymSituation, highSoreness });

    const seen = new Set();
    const valid = [];

    for (const ex of exercises) {
      if (!ex?.name) continue;
      const key = ex.name.toLowerCase();
      if (seen.has(key)) continue;
      if (!isExerciseSafeForUser(ex, limitations, effectiveLevel)) continue;
      seen.add(key);
      valid.push(ex);
      if (valid.length >= targetCount && valid.length >= min) break;
    }

    // If still below targetCount (or min), fill from complementary muscle groups in EXERCISE_LIBRARY without duplicates
    if (valid.length < targetCount) {
      const compGroups = getComplementaryMuscleGroups(dayLabel);
      const candidates = EXERCISE_LIBRARY.filter((e) => compGroups.includes(e.muscleGroup));
      const fallbackPool = [...candidates, ...EXERCISE_LIBRARY];
      for (const cand of fallbackPool) {
        if (valid.length >= targetCount) break;
        const key = cand.name.toLowerCase();
        if (seen.has(key)) continue;
        if (!isExerciseSafeForUser(cand, limitations, effectiveLevel)) continue;
        seen.add(key);
        valid.push({
          ...cand,
          id: cand.id || toExerciseId(cand.name),
          media: getExerciseMedia(cand.name),
          sets: setsOverride ?? cand.sets,
          reps: repsOverride ?? cand.reps,
          rest: restOverride ?? cand.rest,
          whyIncluded: ''
        });
      }
    }

    const finalExercises = valid.slice(0, max);
    const insufficientNotice = finalExercises.length < min
      ? `Only ${finalExercises.length} safe, non-duplicate exercises matched your current injury/limitation filters (minimum ${min} for ${effectiveLevel}).`
      : null;

    return {
      exercises: finalExercises,
      bounds: { min, max },
      targetCount,
      insufficientNotice
    };
  },

  // =========================================================
  // 1. ONBOARDING CONFIG PERSISTENCE
  // =========================================================
  getOnboardingConfig: (uid) => {
    const key = uid ? `user_workout_onboarding_${uid}` : 'user_workout_onboarding_guest';
    try {
      const saved = localStorage.getItem(key);
      if (saved) return { ...DEFAULT_ONBOARDING_CONFIG, ...JSON.parse(saved) };
    } catch (_) {}
    return { ...DEFAULT_ONBOARDING_CONFIG };
  },

  saveOnboardingConfig: (uid, config) => {
    const key = uid ? `user_workout_onboarding_${uid}` : 'user_workout_onboarding_guest';
    const next = { ...DEFAULT_ONBOARDING_CONFIG, ...config, updatedAt: new Date().toISOString() };
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch (_) {}
    return next;
  },

  // =========================================================
  // 2. EXERCISE LIBRARY (11 Muscle Groups, 12 Fields + Alts)
  // =========================================================
  getExerciseMedia,

  getExerciseLibrary: () =>
    EXERCISE_LIBRARY.map((ex) => ({
      ...ex,
      id: ex.id || toExerciseId(ex.name),
      media: getExerciseMedia(ex.name)
    })),

  getMuscleGroups: () => MUSCLE_GROUPS,

  getAlternativeExercisesFor: (exerciseName, experienceLevel = 'Beginner', limitations = '') => {
    const ex = EXERCISE_LIBRARY.find((e) => e.name === exerciseName);
    if (!ex) return [];
    return (ex.alternatives || [])
      .map((alt) => {
        const full = EXERCISE_LIBRARY.find((e) => e.name === alt.name);
        if (!full) {
          return {
            ...alt,
            muscleGroup: ex.muscleGroup,
            targetMuscle: ex.targetMuscle,
            sets: ex.sets,
            reps: ex.reps,
            rest: ex.rest,
            instructions: `${alt.name} (${alt.equipment}) targets ${ex.targetMuscle} with a similar movement pattern.`,
            commonMistakes: [],
            safetyTips: [],
            media: getExerciseMedia(alt.name)
          };
        }
        if (!isExerciseSafeForUser(full, limitations, experienceLevel)) return null;
        return {
          ...full,
          media: getExerciseMedia(full.name),
          reason: alt.reason
        };
      })
      .filter(Boolean);
  },

  // =========================================================
  // 3. INTELLIGENT WORKOUT PLAN GENERATOR
  // =========================================================
  resolveBestSplit: (onboarding = {}, tracker = {}) => {
    const days = Math.min(6, Math.max(2, Number(onboarding.daysPerWeek) || 4));
    const sit = onboarding.gymSituation || 'new';
    const exp = onboarding.experienceLevel || 'Beginner';
    const requested = onboarding.currentSplit || 'Auto';

    if (sit === 'new') return 'Full Body';
    if (sit === 'returning') {
      return days <= 3 ? 'Full Body' : 'Upper / Lower';
    }
    if (requested && requested !== 'Auto') return requested;

    // Auto-recommend based on experience + days
    const completedCount = (tracker?.completedDays || []).length;
    if (exp === 'Beginner' && completedCount < 12) return 'Full Body';
    if (days <= 3) return 'Full Body';
    if (days === 4) return 'Upper / Lower';
    if (days === 5) return exp === 'Advanced' ? 'PPL + Upper Lower' : 'Upper / Lower';
    return 'PPL';
  },

  getWorkoutNutritionGuidance: (profile = {}, goal = 'Muscle Building') => {
    const dietStr = String(profile?.dietPlan || profile?.dietary || '').toLowerCase();
    const allergies = (profile?.selectedAllergies || []).map((a) => a.toLowerCase());
    const dislikes = (profile?.selectedDislikes || []).map((d) => d.toLowerCase());
    const isVegan = dietStr.includes('vegan');
    const isVeg = isVegan || dietStr.includes('veg') || dietStr.includes('jain') || dietStr.includes('swaminarayan');
    const noDairy = isVegan || allergies.includes('dairy') || allergies.includes('lactose');
    const noNuts = allergies.includes('nuts') || allergies.includes('peanuts');

    const g = (goal || 'Muscle Building').toLowerCase();
    let pre = isVeg
      ? (noNuts ? '1 Banana + Roasted Chana or Oats in Water (45 min prior)' : '1 Banana + Oats with Chia & Almonds (45–60 min prior)')
      : '1 Banana + 2 Boiled Egg Whites or Whole-Grain Toast (45–60 min prior)';

    let post = '';
    if (g.includes('fat') || g.includes('weight loss')) {
      post = isVeg
        ? (noDairy ? 'Sprouts & Tofu Stir-Fry Bowl (high protein, controlled calories)' : 'Grilled Paneer & Moong Dal Chilla with Mint Chutney')
        : 'Grilled Chicken or Fish Salad with Quinoa & Lemon';
    } else if (g.includes('strength') || g.includes('muscle') || g.includes('recomp')) {
      post = isVeg
        ? (noDairy ? 'Soya Chunk & Lentil Quinoa Bowl + Roasted Seeds' : '150g Paneer Bhurji or Greek Yogurt Bowl with Complex Carbs')
        : '150g Grilled Chicken Breast / 4 Egg Whites + Brown Rice & Veggies';
    } else {
      post = isVeg
        ? 'Dal, Brown Rice & Mixed Vegetable Bowl'
        : 'Balanced Lean Protein Bowl with Sweet Potato & Greens';
    }

    if (dislikes.some((d) => post.toLowerCase().includes(d))) {
      post = isVeg
        ? 'High-Protein Lentil, Quinoa & Steamed Vegetable Plate'
        : 'Lean Protein Wrap with Mixed Greens & Herbs';
    }

    return {
      preWorkout: pre,
      postWorkout: post,
      hydrationTip: 'Drink 500ml water 1 hr pre-workout and sip 500–750ml during your gym session.'
    };
  },

  getWeeklyWorkoutRoutine: (
    goal = 'Muscle Building',
    dietPlan = 'High Protein Diet',
    workoutDaysStr = '4 days/week',
    preferredWorkout = 'Strength Training',
    onboarding = null,
    profile = {},
    tracker = {},
    wellness = {}
  ) => {
    const cfg = onboarding || DEFAULT_ONBOARDING_CONFIG;
    const effectiveGoal = cfg.fitnessGoal || goal || 'Muscle Building';
    const parsedDays = Number(cfg.daysPerWeek) || parseInt(String(workoutDaysStr).match(/\d+/)?.[0] || '4', 10);
    const daysPerWeek = Math.min(6, Math.max(2, parsedDays));
    const sessionDuration = Number(cfg.sessionDuration) || 60;
    const sit = cfg.gymSituation || 'regular';
    const exp = cfg.experienceLevel || 'Beginner';
    const limitations = cfg.limitations || '';
    const activeSplit = workoutPlannerService.resolveBestSplit({ ...cfg, daysPerWeek }, tracker);

    // Recovery auto-adjustment if high soreness or poor sleep logged
    const highSoreness = wellness?.sorenessLevel === 'High' || (wellness?.sleepHours && Number(wellness.sleepHours) < 5.5);

    // Determine exercise count & volume multipliers strictly by fitness level
    const effectiveLevel = sit === 'new' ? 'Beginner' : exp;
    const { min: levelMin, max: levelMax } = getExerciseCountBounds(effectiveLevel);
    const maxExercises = getTargetExerciseCount({
      experienceLevel: effectiveLevel,
      sessionDuration,
      gymSituation: sit,
      highSoreness
    });
    let setsOverride = null;
    let repsOverride = null;
    let restOverride = null;
    let planBadge = activeSplit;
    let planSummary = '';
    let avoidList = [];

    if (sit === 'new') {
      setsOverride = 2;
      repsOverride = '10-12 controlled';
      restOverride = '75-90 sec';
      planBadge = 'Week 1 Beginner Adaptation';
      planSummary = `Beginner (${levelMin}–${levelMax} exercises/session) • Focuses on learning gym machines, smooth movement control, light resistance, and consistency.`;
      avoidList = [
        'Heavy compound lifting or barbell 1-rep max testing',
        'Training to muscular failure or forced repetitions',
        'Drop sets, supersets, or high-volume advanced techniques',
        'Exercises requiring complex balance before mastering basics'
      ];
    } else if (sit === 'returning') {
      const bd = cfg.breakDuration || '1-3m';
      if (bd === '<2w') {
        setsOverride = 3;
        repsOverride = '8-12 (leave 2 reps in reserve)';
        planSummary = `Short break (<2 weeks) • ${effectiveLevel} (${levelMin}–${levelMax} exercises/session) at ~85% volume.`;
      } else if (bd === '2-4w') {
        setsOverride = 2;
        repsOverride = '10-12 (RPE 6-7)';
        planSummary = `2–4 week break • ${effectiveLevel} (${levelMin}–${levelMax} exercises/session) at ~70% volume ramp-up.`;
      } else {
        setsOverride = 2;
        repsOverride = '10-12 light-moderate';
        restOverride = '90 sec';
        planSummary = `Extended break (${bd}) • ${effectiveLevel} (${levelMin}–${levelMax} exercises/session) with conservative re-entry volume.`;
      }
      planBadge = 'Gradual Return-to-Gym Plan';
      avoidList = [
        'Immediately attempting pre-break personal record weights',
        'Training to failure during your first 2 weeks back',
        'High-eccentric volume overload (negative reps, excessive drop sets)'
      ];
    } else {
      planSummary = `${activeSplit} • ${effectiveLevel} (${levelMin}–${levelMax} exercises/session) • ${daysPerWeek} days/week • ~${sessionDuration} min/session for ${effectiveGoal}.`;
    }

    if (highSoreness && setsOverride === null) {
      setsOverride = 2;
      planSummary += ' (Volume tapered today due to recovery status.)';
    }

    // Build 7-day slot labels
    let dayLabels = [];
    if (activeSplit === 'Custom Split' && cfg.customSplitDays) {
      dayLabels = DAY_ORDER.map((d) => cfg.customSplitDays[d] || 'Rest');
    } else {
      const tpl = SPLIT_TEMPLATES[activeSplit] || SPLIT_TEMPLATES['Upper / Lower'];
      const validKeys = Object.keys(tpl).map(Number).sort((a, b) => a - b);
      const closestKey = validKeys.reduce((prev, curr) => (Math.abs(curr - daysPerWeek) < Math.abs(prev - daysPerWeek) ? curr : prev), validKeys[0]);
      dayLabels = tpl[closestKey] || SPLIT_TEMPLATES['Full Body'][3];
    }

    // For brand-new beginners, replace advanced barbell lifts with machine/dumbbell equivalents
    const beginnerMap = {
      'Barbell Bench Press': 'Chest Press Machine',
      'Barbell Back Squat': 'Leg Press',
      'Barbell Row': 'Seated Cable Row',
      'Romanian Deadlift': 'Seated or Lying Leg Curls',
      'Walking Dumbbell Lunges': 'Dumbbell Hip Thrust'
    };

    const beginnerReasons = {
      'Chest Press Machine': 'Guided chest press path lets you focus on posture and smooth tempo without balance strain.',
      'Dumbbell Bench Press': 'Builds balanced left-right pressing control using manageable light dumbbells.',
      'Lat Pulldown': 'Teaches vertical back engagement safely with adjustable cable resistance.',
      'Seated Cable Row': 'Supports upright posture while strengthening mid-back muscles.',
      'Leg Press': 'Trains quads and glutes with full back support before advancing to free-weight squats.',
      'Goblet Squat': 'Front-loaded dumbbell naturally cues upright torso and proper squat depth.',
      'Seated or Lying Leg Curls': 'Isolates hamstrings smoothly without lower-back fatigue.',
      'Dumbbell Lateral Raises': 'Develops shoulder stability with light weights and controlled tempo.',
      'Machine Shoulder Press': 'Stable overhead pressing track ideal for Week 1 shoulder learning.',
      'Plank Hold': 'Teaches safe core bracing without stressing the lower spine.'
    };

    const schedule = DAY_ORDER.map((day, idx) => {
      const label = dayLabels[idx] || 'Rest';
      const isRest = !label || label.toLowerCase() === 'rest' || label.toLowerCase() === 'recovery';

      if (isRest) {
        return {
          day,
          shortDay: SHORT_DAYS[day],
          muscleGroup: 'Rest & Recovery',
          status: idx === 6 ? 'recovery' : 'rest',
          durationMin: 20,
          warmup: 'Optional 10 min light walk',
          cooldown: '5 min gentle full-body mobility & deep breathing',
          coachNote: 'Muscles repair and grow on recovery days. Prioritize hydration, protein intake, and 7–9 hours of sleep.',
          exercises: []
        };
      }

      let baseList = MUSCLE_GROUP_EXERCISE_MAP[label];
      if (!baseList) {
        // Custom split fuzzy matching
        const lower = label.toLowerCase();
        const customPool = [];
        if (lower.includes('chest')) customPool.push('Dumbbell Bench Press', 'Incline Dumbbell Press', 'Cable Chest Fly');
        if (lower.includes('back')) customPool.push('Lat Pulldown', 'Seated Cable Row', 'Single-Arm Dumbbell Row');
        if (lower.includes('shoulder')) customPool.push('Dumbbell Shoulder Press', 'Dumbbell Lateral Raises', 'Cable Face Pulls');
        if (lower.includes('bicep') || lower.includes('arm')) customPool.push('Dumbbell Bicep Curls', 'Hammer Curls');
        if (lower.includes('tricep') || lower.includes('arm')) customPool.push('Tricep Rope Pushdowns', 'Overhead Dumbbell Tricep Extension');
        if (lower.includes('leg') || lower.includes('quad') || lower.includes('glute')) customPool.push('Leg Press', 'Seated or Lying Leg Curls', 'Dumbbell Hip Thrust', 'Standing Calf Raises');
        if (lower.includes('core') || lower.includes('abs')) customPool.push('Cable Crunches', 'Plank Hold');
        baseList = customPool.length > 0 ? customPool : MUSCLE_GROUP_EXERCISE_MAP['Full Body'];
      }

      const selectedNames = baseList
        .map((n) => (sit === 'new' && beginnerMap[n] ? beginnerMap[n] : n))
        .filter((v, i, a) => a.indexOf(v) === i);

      const built = selectedNames.map((name) =>
        buildSessionExercise(name, {
          limitations,
          experienceLevel: effectiveLevel,
          setsOverride,
          repsOverride,
          restOverride,
          whyIncluded: sit === 'new'
            ? (beginnerReasons[name] || 'Included for controlled Week 1 movement familiarity and safe joint loading.')
            : ''
        })
      );

      const validated = workoutPlannerService.validateSessionExercises({
        exercises: built,
        dayLabel: label,
        experienceLevel: effectiveLevel,
        sessionDuration,
        gymSituation: sit,
        highSoreness,
        limitations,
        setsOverride,
        repsOverride,
        restOverride
      });

      return {
        day,
        shortDay: SHORT_DAYS[day],
        muscleGroup: label,
        status: 'training',
        durationMin: sessionDuration,
        warmup: sit === 'new'
          ? '7 min brisk treadmill walk + arm circles, hip hinges & 1 light practice set per movement'
          : '5–8 min light cardio + dynamic shoulder/hip mobility + 2 ramp-up warm-up sets',
        cooldown: '5 min static stretching for worked muscles + slow nasal breathing',
        coachNote: sit === 'new'
          ? 'Stop each set with 2–3 clean reps left in reserve. Focus on form over weight.'
          : (sit === 'returning'
            ? 'Keep effort around RPE 6–7 today. Rebuilding rhythm matters more than heavy numbers.'
            : `Aim for crisp technique and log your working weights to track progressive overload.`),
        insufficientNotice: validated.insufficientNotice,
        exercises: validated.exercises
      };
    });

    const nutrition = workoutPlannerService.getWorkoutNutritionGuidance(profile, effectiveGoal);

    return {
      routineName: planBadge,
      splitName: activeSplit,
      goal: effectiveGoal,
      focus: planSummary,
      daysPerWeek,
      sessionDuration,
      gymSituation: sit,
      avoidList,
      nutrition,
      preWorkoutMeal: nutrition.preWorkout,
      postWorkoutMeal: nutrition.postWorkout,
      schedule
    };
  },

  // =========================================================
  // 4. INTELLIGENT SPLIT PROGRESSION EVALUATOR
  // =========================================================
  evaluateSplitProgression: (onboarding = {}, tracker = {}, wellness = {}) => {
    const sit = onboarding.gymSituation || 'new';
    const exp = onboarding.experienceLevel || 'Beginner';
    const currentSplit = workoutPlannerService.resolveBestSplit(onboarding, tracker);
    const days = Number(onboarding.daysPerWeek) || 4;
    const completedSessions = Math.max(
      (tracker?.completedDays || []).length,
      (tracker?.history || []).length
    );
    const highSoreness = wellness?.sorenessLevel === 'High';
    const lowSleep = wellness?.sleepHours && Number(wellness.sleepHours) < 6;

    // Never auto-switch, and respect dismissed recommendation
    const buildResult = (recommendedSplit, whyBeneficial, whenToConsider, expectedSchedule) => {
      if (onboarding.dismissedSplitRecommendation === recommendedSplit || recommendedSplit === currentSplit) {
        return { hasRecommendation: false };
      }
      return {
        hasRecommendation: true,
        currentSplit,
        recommendedSplit,
        whyBeneficial,
        whenToConsider,
        expectedSchedule
      };
    };

    if (highSoreness || lowSleep) {
      if (days >= 5 && currentSplit !== 'Upper / Lower') {
        return buildResult(
          'Upper / Lower',
          'Recovery markers show high fatigue or low sleep. Upper / Lower gives 3 rest days per week while still hitting each muscle twice.',
          'Consider switching for the next 2–4 weeks if fatigue persists across sessions.',
          ['Mon: Upper A', 'Tue: Lower A', 'Wed: Rest', 'Thu: Upper B', 'Fri: Lower B', 'Sat/Sun: Rest']
        );
      }
      return { hasRecommendation: false };
    }

    if (sit === 'new' && completedSessions >= 8 && currentSplit === 'Full Body' && days >= 4) {
      return buildResult(
        'Upper / Lower',
        'You have built consistent Full Body habits! Moving to Upper / Lower lets you add focused volume per muscle without overly long sessions.',
        'When your current Full Body weights feel stable and you recover well between sessions.',
        ['Mon: Upper A', 'Tue: Lower A', 'Wed: Rest', 'Thu: Upper B', 'Fri: Lower B', 'Sat/Sun: Rest']
      );
    }

    if (exp === 'Intermediate' && days >= 5 && currentSplit === 'Full Body') {
      return buildResult(
        'PPL',
        'With 5+ training days available, Push / Pull / Legs organizes pushing, pulling, and leg work so overlapping muscles recover cleanly.',
        'When 3x/week Full Body starts feeling rushed or limiting progression.',
        ['Mon: Push', 'Tue: Pull', 'Wed: Legs', 'Thu: Rest', 'Fri: Push', 'Sat: Pull', 'Sun: Rest']
      );
    }

    if (exp === 'Advanced' && days === 6 && currentSplit === 'Upper / Lower') {
      return buildResult(
        'Arnold Split',
        'Chest & Back, Shoulders & Arms, and Legs gives high-frequency arm & shoulder specialization across 6 training days.',
        'When your recovery, sleep (7+ hrs), and nutrition are dialed in.',
        ['Mon: Chest & Back', 'Tue: Shoulders & Arms', 'Wed: Legs', 'Thu: Chest & Back', 'Fri: Shoulders & Arms', 'Sat: Legs', 'Sun: Rest']
      );
    }

    return { hasRecommendation: false };
  },

  // =========================================================
  // 5. AI WORKOUT PLAN GENERATOR (Backend API + Smart Fallback)
  // =========================================================
  generateAiWorkoutPlan: async ({
    goal = 'Muscle Building',
    diet = 'High Protein Diet',
    workoutDays = '4 days/week',
    preferredWorkout = 'Strength Training',
    weightKg = 70,
    heightCm = 172,
    onboarding = null,
    profile = {},
    tracker = {},
    wellness = {}
  }) => {
    const baseRoutine = workoutPlannerService.getWeeklyWorkoutRoutine(
      goal,
      diet,
      workoutDays,
      preferredWorkout,
      onboarding,
      profile,
      tracker,
      wellness
    );

    try {
      const res = await fetch('/api/generate-workout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          goal: baseRoutine.goal,
          diet,
          workoutDays: `${baseRoutine.daysPerWeek} days/week`,
          preferredWorkout: baseRoutine.splitName,
          weightKg,
          heightCm,
          gymSituation: onboarding?.gymSituation || 'regular',
          experienceLevel: onboarding?.experienceLevel || 'Beginner',
          limitations: onboarding?.limitations || ''
        })
      });
      if (res.ok) {
        const data = await res.json();
        if (data?.routine?.schedule && Array.isArray(data.routine.schedule) && data.routine.schedule.length === 7) {
          // Merge AI schedule with structured library fields & alternatives so UI features never break
          const mergedSchedule = DAY_ORDER.map((day, i) => {
            const aiDay = data.routine.schedule[i] || {};
            const localDay = baseRoutine.schedule[i];
            if (!localDay || localDay.status !== 'training') return localDay;
            const enrichedExercises = (aiDay.exercises && aiDay.exercises.length > 0 ? aiDay.exercises : localDay.exercises).map((ex) => {
              const resolvedName = resolveExerciseName(ex.id || ex.name);
              const libMatch = EXERCISE_LIBRARY.find((l) => l.name.toLowerCase() === resolvedName.toLowerCase());
              if (libMatch) {
                return {
                  ...libMatch,
                  id: libMatch.id || toExerciseId(libMatch.name),
                  media: getExerciseMedia(libMatch.name),
                  sets: ex.sets || libMatch.sets,
                  reps: ex.reps || libMatch.reps,
                  rest: ex.rest || libMatch.rest
                };
              }
              return {
                id: toExerciseId(ex.name || 'exercise'),
                muscleGroup: localDay.muscleGroup,
                targetMuscle: localDay.muscleGroup,
                secondaryMuscles: [],
                equipment: 'Gym Equipment',
                difficulty: onboarding?.experienceLevel || 'Beginner',
                instructions: ex.instructions || 'Perform with controlled tempo and full range of motion.',
                commonMistakes: ['Using momentum', 'Rushing the lowering phase'],
                safetyTips: ['Stop if sharp joint pain occurs'],
                alternatives: [{ name: localDay.exercises[0]?.name || 'Chest Press Machine', equipment: 'Gym Machine', difficulty: 'Beginner', reason: 'Structured library alternative' }],
                ...ex,
                media: getExerciseMedia(ex.name)
              };
            });
            const validated = workoutPlannerService.validateSessionExercises({
              exercises: enrichedExercises,
              dayLabel: aiDay.muscleGroup || localDay.muscleGroup,
              experienceLevel: onboarding?.experienceLevel || 'Beginner',
              sessionDuration: onboarding?.sessionDuration || 60,
              gymSituation: onboarding?.gymSituation || 'regular',
              limitations: onboarding?.limitations || ''
            });
            return {
              ...localDay,
              muscleGroup: aiDay.muscleGroup || localDay.muscleGroup,
              insufficientNotice: validated.insufficientNotice,
              exercises: validated.exercises
            };
          });
          return {
            routine: { ...baseRoutine, ...data.routine, schedule: mergedSchedule, nutrition: baseRoutine.nutrition },
            provider: data.provider || 'Groq AI'
          };
        }
      }
    } catch (_) {}

    return { routine: baseRoutine, provider: 'Smart Engine' };
  },

  // =========================================================
  // 6. WORKOUT TRACKER, SETS, LOGS & ALTERNATIVES
  // =========================================================
  normalizeCompletedDays: (cd) => {
    if (Array.isArray(cd)) return cd;
    if (cd && typeof cd === 'object') {
      return Object.entries(cd)
        .filter(([, v]) => v === true || v?.completed)
        .map(([k]) => k);
    }
    return [];
  },

  getWorkoutTracker: (uid) => {
    const key = uid ? `user_workout_tracker_${uid}` : 'user_workout_tracker_guest';
    const empty = {
      completedDays: [],
      completedExercises: {},
      completedSets: {},
      exerciseLogs: {},
      selectedAlternatives: {},
      sessionNotes: {},
      inProgressDays: {},
      personalRecords: {},
      history: []
    };
    try {
      const saved = localStorage.getItem(key);
      if (saved) {
        const parsed = JSON.parse(saved);
        return {
          ...empty,
          ...parsed,
          completedDays: workoutPlannerService.normalizeCompletedDays(parsed?.completedDays),
          history: Array.isArray(parsed?.history) ? parsed.history : []
        };
      }
    } catch (_) {}
    return empty;
  },

  saveWorkoutTracker: (uid, tracker) => {
    const key = uid ? `user_workout_tracker_${uid}` : 'user_workout_tracker_guest';
    try {
      localStorage.setItem(key, JSON.stringify(tracker));
    } catch (_) {}
    return tracker;
  },

  selectExerciseAlternative: (uid, day, originalExerciseName, alternativeName) => {
    const tracker = workoutPlannerService.getWorkoutTracker(uid);
    if (!tracker.selectedAlternatives) tracker.selectedAlternatives = {};
    const k = `${day}_${originalExerciseName}`;
    if (!alternativeName || alternativeName === originalExerciseName) {
      delete tracker.selectedAlternatives[k];
    } else {
      tracker.selectedAlternatives[k] = alternativeName;
    }
    return workoutPlannerService.saveWorkoutTracker(uid, tracker);
  },

  toggleSetCompleted: (uid, day, exerciseName, setIndex, totalSets = 3) => {
    const tracker = workoutPlannerService.getWorkoutTracker(uid);
    if (!tracker.completedSets) tracker.completedSets = {};
    if (!tracker.inProgressDays) tracker.inProgressDays = {};
    const k = `${day}_${exerciseName}`;
    const current = Array.isArray(tracker.completedSets[k])
      ? [...tracker.completedSets[k]]
      : Array(totalSets).fill(false);
    while (current.length < totalSets) current.push(false);
    current[setIndex] = !current[setIndex];
    tracker.completedSets[k] = current;

    // Auto-sync exercise completion checkbox when all sets are ticked
    if (!tracker.completedExercises) tracker.completedExercises = {};
    const allDone = current.slice(0, totalSets).every(Boolean);
    if (allDone) {
      tracker.completedExercises[k] = {
        completed: true,
        ...(tracker.completedExercises[k] || {}),
        date: new Date().toISOString().split('T')[0]
      };
    }

    tracker.inProgressDays[day] = {
      startedAt: tracker.inProgressDays[day]?.startedAt || new Date().toISOString(),
      lastUpdatedAt: new Date().toISOString()
    };

    return workoutPlannerService.saveWorkoutTracker(uid, tracker);
  },

  logExercisePerformance: (uid, day, exerciseName, { weightKg = '', reps = '', notes = '' }) => {
    const tracker = workoutPlannerService.getWorkoutTracker(uid);
    if (!tracker.exerciseLogs) tracker.exerciseLogs = {};
    if (!tracker.personalRecords) tracker.personalRecords = {};
    const k = `${day}_${exerciseName}`;
    const prev = tracker.exerciseLogs[k];
    const wNum = parseFloat(weightKg);

    tracker.exerciseLogs[k] = {
      weightKg: weightKg !== '' ? weightKg : (prev?.weightKg || ''),
      reps: reps !== '' ? reps : (prev?.reps || ''),
      notes: notes !== undefined ? notes : (prev?.notes || ''),
      updatedAt: new Date().toISOString().split('T')[0],
      previousPerformance: prev && prev.weightKg ? { weightKg: prev.weightKg, reps: prev.reps, date: prev.updatedAt } : prev?.previousPerformance || null
    };

    if (!isNaN(wNum) && wNum > 0) {
      const currentPR = tracker.personalRecords[exerciseName]?.maxWeightKg || 0;
      if (wNum >= currentPR) {
        tracker.personalRecords[exerciseName] = {
          maxWeightKg: wNum,
          reps: reps || prev?.reps || '',
          date: new Date().toISOString().split('T')[0]
        };
      }
    }

    return workoutPlannerService.saveWorkoutTracker(uid, tracker);
  },

  saveSessionNote: (uid, day, note) => {
    const tracker = workoutPlannerService.getWorkoutTracker(uid);
    if (!tracker.sessionNotes) tracker.sessionNotes = {};
    tracker.sessionNotes[day] = note;
    return workoutPlannerService.saveWorkoutTracker(uid, tracker);
  },

  toggleExerciseTracked: (uid, day, exerciseName, weightKg = '', setsReps = '') => {
    const tracker = workoutPlannerService.getWorkoutTracker(uid);
    if (!tracker.completedExercises) tracker.completedExercises = {};
    const key = `${day}_${exerciseName}`;
    if (tracker.completedExercises[key]) {
      delete tracker.completedExercises[key];
    } else {
      tracker.completedExercises[key] = {
        completed: true,
        weightKg: weightKg || 'Bodyweight',
        setsReps,
        date: new Date().toISOString().split('T')[0]
      };
      if (weightKg && !isNaN(parseFloat(weightKg))) {
        const w = parseFloat(weightKg);
        const currentPR = tracker.personalRecords?.[exerciseName]?.maxWeightKg || 0;
        if (w >= currentPR) {
          if (!tracker.personalRecords) tracker.personalRecords = {};
          tracker.personalRecords[exerciseName] = {
            maxWeightKg: w,
            date: new Date().toISOString().split('T')[0]
          };
        }
      }
    }
    return workoutPlannerService.saveWorkoutTracker(uid, tracker);
  },

  markDayWorkoutCompleted: (uid, day, muscleGroup, durationMin = 45) => {
    const tracker = workoutPlannerService.getWorkoutTracker(uid);
    tracker.completedDays = workoutPlannerService.normalizeCompletedDays(tracker.completedDays);
    if (!tracker.completedDays.includes(day)) {
      tracker.completedDays.push(day);
    }
    if (tracker.inProgressDays?.[day]) {
      delete tracker.inProgressDays[day];
    }
    const today = new Date().toISOString().split('T')[0];
    if (!tracker.history) tracker.history = [];
    tracker.history.unshift({
      date: today,
      day,
      muscleGroup,
      durationMin,
      caloriesBurned: Math.round(durationMin * 6.5)
    });
    return workoutPlannerService.saveWorkoutTracker(uid, tracker);
  },

  // =========================================================
  // 7. PROGRESSIVE OVERLOAD & RECOVERY GUARDRAILS
  // =========================================================
  getProgressiveOverloadSuggestion: (exercise, log, pr, experienceLevel = 'Beginner', wellness = {}) => {
    if (wellness?.painReported) {
      return {
        action: 'stop',
        headline: 'Pain Guardrail Active',
        detail: `You reported pain${wellness.painArea ? ` (${wellness.painArea})` : ''}. Stop any aggravating exercise and choose a pain-free alternative or rest.`
      };
    }
    if (wellness?.sorenessLevel === 'High' || (wellness?.sleepHours && Number(wellness.sleepHours) < 5.5)) {
      return {
        action: 'deload',
        headline: 'Recovery First Today',
        detail: 'High soreness or low sleep detected. Hold current weight or reduce by ~10% and stop 2–3 reps shy of failure.'
      };
    }
    const loggedW = parseFloat(log?.weightKg || pr?.maxWeightKg || 0);
    if (!loggedW || isNaN(loggedW)) {
      return {
        action: 'baseline',
        headline: 'Establish Baseline',
        detail: `Log your working weight and reps for ${exercise.name} today so the system can calculate your next increment.`
      };
    }

    const inc = experienceLevel === 'Beginner' ? 2.5 : 1.25;
    return {
      action: 'increase',
      headline: `Ready for +${inc} kg or +1 rep`,
      detail: `Last logged ${loggedW} kg${log?.reps ? ` × ${log.reps} reps` : ''}. If all target sets felt clean with good form, try ${(loggedW + inc).toFixed(1)} kg or add 1 rep per set.`
    };
  },

  // =========================================================
  // 8. PROGRESS & RECOVERY TRACKING
  // =========================================================
  getProgressAndWellness: (uid, currentWeight = 70) => {
    const key = uid ? `user_progress_wellness_${uid}` : 'user_progress_wellness_guest';
    const defaults = {
      weightHistory: [
        { date: new Date().toISOString().split('T')[0], weightKg: currentWeight }
      ],
      hydrationLiters: 2.0,
      stretchingDone: false,
      sleepHours: 7.5,
      sorenessLevel: 'Mild', // 'None' | 'Mild' | 'Moderate' | 'High'
      energyLevel: 'Moderate', // 'Low' | 'Moderate' | 'High'
      painReported: false,
      painArea: ''
    };
    try {
      const saved = localStorage.getItem(key);
      if (saved) return { ...defaults, ...JSON.parse(saved) };
    } catch (_) {}
    return defaults;
  },

  logWeightProgress: (uid, weightKg) => {
    const data = workoutPlannerService.getProgressAndWellness(uid, weightKg);
    const today = new Date().toISOString().split('T')[0];
    data.weightHistory = (data.weightHistory || []).filter((w) => w.date !== today);
    data.weightHistory.push({ date: today, weightKg: parseFloat(weightKg) });
    data.weightHistory.sort((a, b) => new Date(a.date) - new Date(b.date));
    const key = uid ? `user_progress_wellness_${uid}` : 'user_progress_wellness_guest';
    try { localStorage.setItem(key, JSON.stringify(data)); } catch (_) {}
    return data;
  },

  updateWellness: (uid, updates) => {
    const data = workoutPlannerService.getProgressAndWellness(uid);
    const updated = { ...data, ...updates };
    const key = uid ? `user_progress_wellness_${uid}` : 'user_progress_wellness_guest';
    try { localStorage.setItem(key, JSON.stringify(updated)); } catch (_) {}
    return updated;
  },

  // =========================================================
  // 9. AI FITNESS COACH
  // =========================================================
  askAiFitnessCoach: async ({ question, goal, diet, weightKg, targetWeightKg, sleepHours, sorenessLevel }) => {
    try {
      const res = await fetch('/api/fitness-coach', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question, goal, diet, weightKg, targetWeightKg, sleepHours, sorenessLevel })
      });
      if (res.ok) {
        const data = await res.json();
        if (data?.reply) return { reply: data.reply, provider: data.provider || 'Groq AI' };
      }
    } catch (_) {}

    const q = question.toLowerCase();
    if (q.includes('pain') || q.includes('sore') || q.includes('injury')) {
      return {
        reply: `If you experience sharp pain, stop the aggravating movement immediately and swap to a joint-friendly alternative using the "Alternative Exercises" button. For muscle soreness, prioritize 7–9 hours of sleep and light active recovery.`,
        provider: 'Smart Coach'
      };
    }
    if (q.includes('pre') || q.includes('before') || q.includes('eat')) {
      return {
        reply: `Before training (${goal}), have quick-digesting carbs + light protein 45–60 min prior (e.g., 1 banana + roasted chana or oats). Post-workout, pair ${diet} protein with complex carbs within 90 minutes.`,
        provider: 'Smart Coach'
      };
    }
    if (q.includes('overload') || q.includes('weight') || q.includes('heavy')) {
      return {
        reply: `Aim for progressive overload only when all target reps feel clean and controlled. Add 1–2 reps per set first, then increase load by 1.25–2.5 kg.`,
        provider: 'Smart Coach'
      };
    }
    return {
      reply: `Great question for your ${goal} journey! Stay consistent with your scheduled split, log your weights and reps each session, and keep protein & sleep steady (${weightKg} kg → ${targetWeightKg || weightKg} kg).`,
      provider: 'Smart Coach'
    };
  }
};
