// OPTIMAL starter data. Nothing here is saved to the account until the person changes it.
const MUSCLES = ['Chest','Back','Shoulders','Biceps','Triceps','Quads','Hamstrings','Glutes','Calves','Abs and core'];
const EQUIP = ['Barbell','Dumbbell','Machine','Cable','Smith machine','Bodyweight'];

// id | name | primary | secondary | equipment | C compound / I isolation | rest seconds
const LIBRARY = `
bench|Barbell bench press|Chest|Triceps,Shoulders|Barbell|C|180
db-bench|Dumbbell bench press|Chest|Triceps,Shoulders|Dumbbell|C|150
incline-db|Incline dumbbell press|Chest|Shoulders,Triceps|Dumbbell|C|150
incline-smith|Incline Smith press|Chest|Shoulders,Triceps|Smith machine|C|150
chest-press|Machine chest press|Chest|Triceps,Shoulders|Machine|C|150
incline-machine|Incline machine press|Chest|Shoulders,Triceps|Machine|C|150
cable-fly|Seated cable fly|Chest|Shoulders|Cable|I|90
pec-deck|Pec deck|Chest||Machine|I|90
dip|Chest dip|Chest|Triceps,Shoulders|Bodyweight|C|150
push-up|Deficit push-up|Chest|Triceps,Abs and core|Bodyweight|C|90
pull-up|Pull-up|Back|Biceps|Bodyweight|C|180
pulldown|Lat pulldown|Back|Biceps|Cable|C|120
neutral-pulldown|Neutral-grip pulldown|Back|Biceps|Cable|C|120
one-arm-pulldown|Single-arm cable pulldown|Back|Biceps|Cable|C|90
cs-row|Chest-supported row|Back|Biceps,Shoulders|Machine|C|150
cable-row|Seated cable row|Back|Biceps|Cable|C|120
db-row|Single-arm dumbbell row|Back|Biceps|Dumbbell|C|120
bb-row|Barbell row|Back|Biceps,Hamstrings|Barbell|C|180
pullover|Cable pullover|Back||Cable|I|90
ohp|Barbell overhead press|Shoulders|Triceps|Barbell|C|180
db-ohp|Seated dumbbell shoulder press|Shoulders|Triceps|Dumbbell|C|150
machine-ohp|Machine shoulder press|Shoulders|Triceps|Machine|C|150
cable-lateral|Cable lateral raise|Shoulders||Cable|I|75
db-lateral|Dumbbell lateral raise|Shoulders||Dumbbell|I|75
machine-lateral|Machine lateral raise|Shoulders||Machine|I|75
rear-fly|Reverse pec deck|Shoulders|Back|Machine|I|75
cable-rear|Cable rear delt fly|Shoulders|Back|Cable|I|75
incline-curl|Incline dumbbell curl|Biceps||Dumbbell|I|90
cable-curl|Cable curl|Biceps||Cable|I|90
preacher|Machine preacher curl|Biceps||Machine|I|90
ez-curl|EZ-bar curl|Biceps||Barbell|I|90
hammer|Hammer curl|Biceps||Dumbbell|I|90
oh-ext|Overhead cable extension|Triceps||Cable|I|90
pushdown|Cable pushdown|Triceps||Cable|I|90
skull|Lying EZ-bar extension|Triceps||Barbell|I|90
cg-bench|Close-grip bench press|Triceps|Chest,Shoulders|Barbell|C|150
squat|Barbell back squat|Quads|Glutes,Hamstrings|Barbell|C|210
hack|Hack squat|Quads|Glutes|Machine|C|180
leg-press|Leg press|Quads|Glutes|Machine|C|180
smith-squat|Smith machine squat|Quads|Glutes|Smith machine|C|180
bss|Bulgarian split squat|Quads|Glutes|Dumbbell|C|150
leg-ext|Leg extension|Quads||Machine|I|90
goblet|Goblet squat|Quads|Glutes,Abs and core|Dumbbell|C|120
rdl|Romanian deadlift|Hamstrings|Glutes,Back|Barbell|C|180
db-rdl|Dumbbell Romanian deadlift|Hamstrings|Glutes,Back|Dumbbell|C|150
seated-curl|Seated leg curl|Hamstrings||Machine|I|90
lying-curl|Lying leg curl|Hamstrings||Machine|I|90
back-ext|45° back extension|Hamstrings|Glutes,Back|Bodyweight|C|90
deadlift|Conventional deadlift|Back|Hamstrings,Glutes|Barbell|C|210
hip-thrust|Barbell hip thrust|Glutes|Hamstrings|Barbell|C|150
machine-thrust|Machine hip thrust|Glutes|Hamstrings|Machine|C|150
kickback|Cable glute kickback|Glutes||Cable|I|75
abduction|Machine hip abduction|Glutes||Machine|I|75
reverse-lunge|Deficit reverse lunge|Glutes|Quads|Dumbbell|C|120
stand-calf|Standing calf raise|Calves||Machine|I|75
seat-calf|Seated calf raise|Calves||Machine|I|75
press-calf|Leg press calf raise|Calves||Machine|I|75
cable-crunch|Cable crunch|Abs and core||Cable|I|75
ab-machine|Machine crunch|Abs and core||Machine|I|75
leg-raise|Hanging leg raise|Abs and core||Bodyweight|I|75
ab-wheel|Ab wheel rollout|Abs and core||Bodyweight|I|90
pallof|Pallof press|Abs and core||Cable|I|60
`.trim().split('\n').map(l=>{const [id,name,m,s,eq,c,r]=l.split('|');return{id,name,muscle:m,second:s?s.split(','):[],equip:eq,cat:c==='C'?'Compound':'Isolation',rest:+r}});

const P=(ex,sets,lo,hi,rir=2)=>({ex,sets,lo,hi,rir,rest:LIBRARY.find(e=>e.id===ex).rest});
const day=(id,name,...v)=>({id,name,vars:v.map((items,i)=>({id:id+'-'+i,name:['Standard','Short','Dumbbell only'][i],items}))});

const SPLITS=[
 {id:'ppl',name:'Push, pull, legs',days:[
  day('push','Push',
   [P('incline-db',3,6,10),P('chest-press',3,8,12),P('cable-fly',2,10,15,1),P('cable-lateral',3,12,20,1),P('oh-ext',3,10,15,1)],
   [P('chest-press',3,6,10,1),P('machine-lateral',2,12,20,1),P('pushdown',2,10,15,1)],
   [P('incline-db',3,6,10),P('db-bench',3,8,12),P('db-lateral',3,12,20,1)]),
  day('pull','Pull',
   [P('pulldown',3,6,10),P('cs-row',3,8,12),P('pullover',2,10,15,1),P('rear-fly',3,12,20,1),P('incline-curl',3,8,12,1)],
   [P('pulldown',3,8,12,1),P('cs-row',2,8,12,1),P('cable-curl',2,10,15,1)],
   [P('db-row',4,8,12),P('incline-curl',3,8,12,1),P('hammer',2,10,15,1)]),
  day('legs','Legs',
   [P('hack',3,6,10),P('rdl',3,6,10),P('leg-ext',2,10,15,1),P('seated-curl',3,8,12,1),P('stand-calf',3,8,15,1)],
   [P('leg-press',3,8,12,1),P('seated-curl',3,8,12,1),P('stand-calf',2,8,15,1)],
   [P('bss',3,8,12),P('db-rdl',3,8,12),P('goblet',2,12,20,1)])]},
 {id:'ul',name:'Upper, lower',days:[
  day('ua','Upper A',[P('chest-press',3,6,10),P('cs-row',3,6,10),P('incline-db',2,8,12),P('pulldown',2,8,12),P('cable-lateral',3,12,20,1),P('cable-curl',2,10,15,1),P('oh-ext',2,10,15,1)],[P('chest-press',3,6,10,1),P('cs-row',3,6,10,1),P('cable-lateral',2,12,20,1)]),
  day('la','Lower A',[P('hack',3,6,10),P('rdl',3,6,10),P('leg-ext',2,10,15,1),P('stand-calf',3,8,15,1),P('cable-crunch',2,10,15,1)],[P('hack',3,6,10,1),P('seated-curl',2,8,12,1)]),
  day('ub','Upper B',[P('pull-up',3,5,10),P('machine-ohp',3,6,10),P('cable-row',2,8,12),P('cable-fly',3,10,15,1),P('rear-fly',2,12,20,1),P('incline-curl',2,8,12,1)],[P('pulldown',3,6,10,1),P('machine-ohp',3,6,10,1),P('cable-fly',2,10,15,1)]),
  day('lb','Lower B',[P('leg-press',3,8,12),P('seated-curl',3,8,12,1),P('hip-thrust',3,8,12),P('seat-calf',3,10,20,1),P('leg-raise',2,8,15,1)],[P('leg-press',3,8,12,1),P('hip-thrust',2,8,12,1)])]},
 {id:'fb',name:'Full body, 3 days',days:[
  day('fa','Full A',[P('hack',3,6,10),P('chest-press',3,6,10),P('cs-row',3,8,12),P('seated-curl',2,8,12,1),P('cable-lateral',2,12,20,1)],[P('hack',2,6,10,1),P('chest-press',2,6,10,1),P('cs-row',2,8,12,1)]),
  day('fb2','Full B',[P('rdl',3,6,10),P('incline-db',3,8,12),P('pulldown',3,8,12),P('leg-ext',2,10,15,1),P('cable-curl',2,10,15,1)],[P('rdl',2,6,10),P('incline-db',2,8,12,1),P('pulldown',2,8,12,1)]),
  day('fc','Full C',[P('leg-press',3,8,12),P('machine-ohp',3,6,10),P('cable-row',3,8,12),P('hip-thrust',2,8,12),P('oh-ext',2,10,15,1)],[P('leg-press',2,8,12,1),P('machine-ohp',2,6,10,1),P('cable-row',2,8,12,1)])]}
];

// Sample history (lb): [days before anchor, name, {exercise: "weight x reps @RIR ..."}]; w = warm-up
const DEMO=[
 [21,'Push',{'incline-db':'w25x10 45x10@2 45x9@1 45x8@1','chest-press':'120x11@2 120x10@2 120x9@1','cable-fly':'25x13@2 25x12@1','cable-lateral':'10x16@1 10x15@1 10x13@1','oh-ext':'35x13@2 35x12@1 35x11@1'}],
 [19,'Pull',{'pulldown':'w70x10 120x9@2 120x8@2 120x8@1','cs-row':'90x10@2 90x10@2 90x9@1','pullover':'40x13@2 40x12@1','rear-fly':'70x15@1 70x14@1 70x13@1','incline-curl':'20x11@2 20x10@1 20x9@1'}],
 [17,'Legs',{'hack':'w90x8 180x9@2 180x8@2 180x8@1','rdl':'155x10@3 155x9@2 155x9@2','leg-ext':'110x13@1 110x12@1','seated-curl':'90x12@1 90x11@1 90x10@1','stand-calf':'140x12@1 140x11@1 140x10@1'}],
 [14,'Push',{'incline-db':'w25x10 50x9@2 50x8@1 50x8@1','chest-press':'120x12@2 120x11@1 120x10@1','cable-fly':'25x14@1 25x13@1','cable-lateral':'10x17@1 10x15@1 10x14@1','oh-ext':'35x14@1 35x13@1 35x12@1'}],
 [12,'Pull',{'pulldown':'w70x10 120x10@2 120x9@1 120x8@1','cs-row':'90x11@2 90x11@1 90x10@1','pullover':'40x14@1 40x13@1','rear-fly':'70x15@1 70x14@1 70x13@1','incline-curl':'20x11@1 20x10@1 20x9@1'}],
 [10,'Legs',{'hack':'w90x8 180x10@2 180x9@1 180x8@1','rdl':'155x10@2 155x10@2 155x9@2','leg-ext':'110x14@1 110x13@1','seated-curl':'90x12@1 90x12@1 90x11@1','stand-calf':'140x13@1 140x12@1 140x11@1'}],
 [7,'Push',{'incline-db':'w25x10 50x10@2 50x9@1 50x8@0','chest-press':'120x12@2 120x12@1 120x12@1','cable-fly':'25x15@1 25x13@0','cable-lateral':'10x17@1 10x16@1 10x14@0','oh-ext':'35x15@1 35x15@1 35x15@1'}],
 [5,'Pull',{'pulldown':'w70x10 120x10@1 120x10@1 120x9@1','cs-row':'90x12@2 90x12@1 90x12@1','pullover':'40x15@1 40x14@1','rear-fly':'70x15@1 70x14@1 70x13@1','incline-curl':'20x11@1 20x10@1 20x9@0'}],
 [3,'Legs',{'hack':'w90x8 185x9@2 185x8@1 185x8@1','rdl':'155x10@2 155x10@2 155x10@1','leg-ext':'110x15@1 110x13@0','seated-curl':'90x11@1 90x11@0 90x10@0','stand-calf':'140x14@1 140x12@1 140x11@1'}]
];
