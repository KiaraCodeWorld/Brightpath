// Texas Education Agency 2022 Grade 4 Mathematics paper answer key.
(() => {
 const specs=[
  ['C','Elapsed time'],['J','Place value'],['C','Multiplication'],['F','Geometry'],['D','Fractions'],
  ['F','Data'],['8.54','Decimals'],['J','Angles'],['B','Decimals'],['H','Perimeter and area'],
  ['B','Division'],['F','Financial literacy'],['C','Fractions'],['F','Multiplication'],['1.8','Decimals'],
  ['G','Estimation'],['D','Geometry'],['G','Fractions'],['C','Decimals'],['J','Multiplication'],
  ['A','Measurement'],['G','Fractions'],['D','Measurement'],['F','Fractions'],['C','Place value'],
  ['2','Data'],['B','Angles'],['J','Operations'],['B','Financial literacy'],['F','Division'],
  ['C','Geometry'],['J','Decimals'],['A','Area'],['H','Patterns']
 ];
 const pages=[8,8,9,9,10,11,11,12,12,13,13,14,15,16,16,17,18,19,20,21,22,23,24,24,25,25,26,27,27,28,28,29,29,30];
 const descriptions=[
  'Jon put a pie in the oven at 5:15 p.m. and took it out 35 minutes later. At what time did he take it out?',
  'A town had three and fourteen-hundredths inches of rain during June. What is the value of the digit in the tenths place?',
  'A teacher ordered 26 marker sets with 100 markers in each. How many markers are in all 26 sets?',
  'A drawing shows two line segments. What does the drawing show?',
  'A store sells barbecue, cheese, and plain potato chips. Which statement about the fraction of plain chips is true?',
  'A frequency table of books donated over fourteen days is incomplete. Which row is incomplete?',
  'Trail Y is 2.7 miles long and Trail Z is 5.84 miles long. What is their total length?',
  'Angle SRT is 35 degrees and angle TRV is 65 degrees. What is the measure of angle SRV?',
  'Point J is shown on a number line. Which number does J represent?',
  'A rectangle has perimeter 40 centimeters and area 64 square centimeters. Which model could represent it?',
  'Five fourth-grade classes used 300 sheets of paper to make flowers, using 4 sheets per flower. Each class made the same number. How many did each class make?',
  'A table shows Trina’s rent, water, electricity, and cable bills over three months. Which expenses were variable?',
  'A table shows the fraction of each lawn already mowed by four people. Which people have mowed more than one-half of their lawns?',
  'Erin has 12 pictures from a field trip and twice as many from a vacation. Which strip diagram represents the total?',
  'What decimal number is equivalent to 18 over 10?',
  'A table lists distances a family will travel. Which is the best estimate of the combined miles?',
  'Several figures were sorted into a group. Which statement best describes them?',
  'Which expression does not represent seven-tenths as a sum of fractions?',
  'Four shaded models represent grape prices. Which stores have a price greater than $1.60 and less than $1.90?',
  'Lori started drawing an array with one full row and one full column. Which equation can it represent?',
  'A conversion table shows feet and inches. How many inches long is a wall that is 12 feet long?',
  'A table shows the fractions of correct answers for five students. Which comparison is true?',
  'There were 3 quarts of water. A student poured out 1 quart 3 cups. How much water in quarts and cups remained?',
  'A gardener planted 28 bushes in four rows. Shaded parts represent lilacs. Which equation gives the fraction of lilac bushes?',
  'Yolanda’s number has 8 in the millions place, 6 in the thousands place, and 2 in the hundredths place. Which number could it be?',
  'A list and a stem-and-leaf plot show basketball scores. What number completes the missing leaf?',
  'Angle TUV is shown on a protractor. What is its measure to the nearest degree?',
  'Fifty books were returned Thursday and four times as many Friday. Which equations find the total?',
  'Which statements describe a bank’s primary services: lending money, savings and checking accounts, package pickup, and cashing checks?',
  'A baker needs 9 eggs per cake and has 8 cartons of 12 eggs. What is the greatest number of cakes the baker can make?',
  'A set of figures is shown. Which has an acute angle, a right angle, and an obtuse angle?',
  'Which mixed number is equivalent to 17.04?',
  'A rectangular place mat is 18 inches long and 12 inches wide. What is its area in square inches?',
  'A table shows positions and values in a pattern. Which expressions show how to find each value from its position?'
 ];
 const numeric=new Set([7,15,26]);
 window.TESTS.push({id:'staar-2022-grade4-v1',title:'STAAR Grade 4 Math · 2022',subtitle:'34-question released test',minutes:75,countdownMinutes:75,color:'blue',source:'test-pdfs/staar-2022-grade4.pdf',answerKeyNote:'Answers follow the Texas Education Agency’s 2022 Grade 4 Mathematics paper answer key.',questions:specs.map(([answer,topic],i)=>({
  id:`staar2022-${i+1}`,type:numeric.has(i+1)?'pdf-text':'pdf-single',topic,text:descriptions[i],sourcePage:pages[i],image:`test-images/staar2022/q${String(i+1).padStart(2,'0')}.png`,answer,options:(i%2===0?['A','B','C','D']:['F','G','H','J']),explanation:'Answer from the Texas Education Agency 2022 Grade 4 Mathematics paper key.'
 }))});
})();
