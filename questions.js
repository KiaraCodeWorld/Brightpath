// Sample content. Add future PDF-based tests here, preserving unique IDs.
window.TESTS = [
 {id:'math-1', title:'Math foundations', subtitle:'Build your confidence', minutes:12, color:'blue', questions:[
  {id:'a1',topic:'Number sense',text:'Which number is a composite number?',options:['2','21','29','37'],answer:1,explanation:'21 has factors other than 1 and itself: 3 × 7 = 21.'},
  {id:'a2',topic:'Fractions',text:'What is 1/4 + 2/4?',options:['1/4','2/4','3/4','3/8'],answer:2,explanation:'Add the numerators and keep the denominator: 1/4 + 2/4 = 3/4.'},
  {id:'a3',topic:'Geometry',text:'How many degrees are in a right angle?',options:['45°','90°','180°','360°'],answer:1,explanation:'A right angle measures 90 degrees.'},
  {id:'a4',topic:'Number sense',text:'What is the value of the digit 3 in 3,582?',options:['3','30','300','3,000'],answer:3,explanation:'The 3 is in the thousands place, so its value is 3,000.'},
  {id:'a5',topic:'Fractions',text:'Which fraction is equivalent to 1/2?',options:['2/4','1/4','2/3','3/4'],answer:0,explanation:'Two out of four equal parts is the same as one out of two equal parts.'}]},
 {id:'math-2', title:'Fractions & friends',subtitle:'Make sense of parts',minutes:12,color:'teal',questions:[
  {id:'b1',topic:'Fractions',text:'Which fraction is greater than 1/2?',options:['1/4','3/4','2/8','1/8'],answer:1,explanation:'3/4 is greater than 2/4, which equals 1/2.'},
  {id:'b2',topic:'Fractions',text:'What is 5/8 − 2/8?',options:['3/8','3/16','7/8','2/8'],answer:0,explanation:'Subtract the numerators: 5 − 2 = 3. The denominator stays 8.'},
  {id:'b3',topic:'Number sense',text:'What is 6 × 8?',options:['42','46','48','54'],answer:2,explanation:'Six groups of eight make 48.'},
  {id:'b4',topic:'Geometry',text:'A rectangle is 6 inches long and 3 inches wide. What is its area?',options:['9 square inches','18 square inches','18 inches','12 square inches'],answer:1,explanation:'Area = length × width, so 6 × 3 = 18 square inches.'},
  {id:'b5',topic:'Fractions',text:'Which fraction is equivalent to 3/10?',options:['3/100','30/100','13/100','33/100'],answer:1,explanation:'Multiply both numerator and denominator by 10: 3/10 = 30/100.'}]},
 {id:'math-3', title:'Math challenge',subtitle:'Put your skills to work',minutes:15,color:'orange',questions:[
  {id:'c1',topic:'Geometry',text:'A rectangle is 5 feet long and 4 feet wide. What is its perimeter?',options:['9 feet','18 feet','20 feet','25 feet'],answer:1,explanation:'Add all four sides: 5 + 4 + 5 + 4 = 18 feet.'},
  {id:'c2',topic:'Number sense',text:'What is 4,200 ÷ 10?',options:['42','420','4,190','42,000'],answer:1,explanation:'Dividing by 10 gives 420.'},
  {id:'c3',topic:'Fractions',text:'What is 3/6 + 2/6?',options:['5/12','1/6','5/6','6/6'],answer:2,explanation:'Add the numerators: 3 + 2 = 5. Keep the denominator 6.'},
  {id:'c4',topic:'Geometry',text:'An angle measuring 120° is what type of angle?',options:['Acute','Right','Obtuse','Straight'],answer:2,explanation:'An obtuse angle is greater than 90° and less than 180°.'},
  {id:'c5',topic:'Number sense',text:'What is 36 × 2?',options:['62','68','72','82'],answer:2,explanation:'Two groups of 36 make 72.'}]}
];

// Converted Sunshine Math Week 2. Each part is independently answerable.
window.TESTS.push({id:'sunshine-week-2-v1',title:'Sunshine Math · Week 2',subtitle:'Questions from your worksheet',minutes:30,countdownMinutes:30,color:'teal',source:'test-pdfs/week-2.pdf',questions:[
 {id:'w2-1',topic:'Measurement',text:'Hair grows about ½ inch each month. After you shave your head, how many years will it be until your hair is 1 foot in length?',type:'text',answer:'2',unit:'years',explanation:'12 inches ÷ ½ inch per month = 24 months, or 2 years.'},
 {id:'w2-2',topic:'Money and percentages',text:'Robert received a weekly allowance of $6. He put 50% in his empty piggy bank, then took out 50% of that money. How much was left in the piggy bank?',type:'text',answer:'1.5',unit:'dollars',explanation:'Half of $6 is $3; half of $3 is $1.50.'},
 {id:'w2-3',topic:'Patterns',text:'Fill in the missing numbers: 113, __, 95, 86, 77, __, 59, __, 41, 32, 23, 14, 5.',type:'parts',labels:['First blank','Second blank','Third blank'],answer:['104','68','50'],explanation:'The pattern decreases by 9 each time.'},
 {id:'w2-4',topic:'Number sense',text:'Sabrina adds whole numbers in order: 1 + 2 + 3 + 4 + 5 + … What is the last number she would add to get the sum over 1,000?',type:'text',answer:'45',explanation:'The sum through 44 is 990; adding 45 gives 1,035.'},
 {id:'w2-5',topic:'Time',text:'A movie began at 1:45 pm and lasted 4 hours and 27 minutes. At what time did it end?',type:'text',answer:'6:12 pm',accepted:['6:12','6:12pm','18:12'],explanation:'1:45 pm + 4 hours = 5:45 pm; 27 more minutes makes 6:12 pm.'},
 {id:'w2-6',topic:'Logic',text:'Maria, Colleen, Patsy, and Kenyada are 8, 9, 10, and 11 years old. Maria is older than Patsy and younger than Kenyada. Colleen is younger than Maria and older than Patsy. What is each girl’s age?',type:'parts',labels:['Maria','Colleen','Patsy','Kenyada'],answer:['10','9','8','11'],explanation:'From youngest to oldest: Patsy, Colleen, Maria, Kenyada.'},
 {id:'w2-7',topic:'Probability',text:'On a game board, blue moves you ahead 1 space, red moves you ahead 2 spaces, and orange moves you back 1 space. The spinner has three equal sections. After 30 spins, about where would you expect to be relative to where you started?',type:'parts',labels:['Number of spaces','Direction (ahead or behind)'],answer:['20','ahead'],explanation:'Expect about 10 of each color: 10 + 20 − 10 = 20 spaces ahead.'},
 {id:'w2-8',topic:'Equations',text:'Three pencil sharpeners and two one-gram blocks balance a 100-gram weight and another one-gram block. Margarit claimed each sharpener weighs 30 grams. Was she correct? How much does each sharpener weigh?',type:'parts',labels:['Was she correct? (yes or no)','Weight in grams'],answer:['no','33'],explanation:'3 sharpeners + 2 = 101 grams, so 3 sharpeners weigh 99 grams and each weighs 33 grams.'}
]});
