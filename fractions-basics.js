// Grade 4 Fractions · Equivalent fractions practice test
(() => {
 const questions=[
  {type:'pdf-single',topic:'Equivalent fractions',answer:1,options:['A','B','C','D'],text:'Which fraction is equivalent to 1/2?',explanation:'1/2 is equivalent to 2/4, 3/6, 4/8, and so on. When you multiply the numerator and denominator by the same number, the fraction stays equal.'},
  {type:'pdf-single',topic:'Equivalent fractions',answer:0,options:['A','B','C','D'],text:'Which of these fractions is equivalent to 3/4?',explanation:'3/4 is equivalent to 6/8, 9/12, 12/16, and so on. Multiply both the numerator and denominator by the same number to find equivalent fractions.'},
  {type:'pdf-single',topic:'Equivalent fractions',answer:2,options:['A','B','C','D'],text:'Are 2/3 and 4/6 equivalent?',explanation:'Yes, 2/3 and 4/6 are equivalent. If you multiply 2 by 2, you get 4. If you multiply 3 by 2, you get 6. So 2/3 = 4/6.'},
  {type:'pdf-parts',topic:'Equivalent fractions',answer:['2','8','4'],labels:['Numerator','Denominator','Multiply by'],text:'Complete this equivalent fraction: 1/4 = ?/8. What number do you multiply both the numerator and denominator by?',explanation:'To get from 1/4 to ?/8, multiply 4 by 2 to get 8. So multiply both the numerator (1) and denominator (4) by 2: 1/4 = 2/8.'},
  {type:'pdf-single',topic:'Equivalent fractions',answer:3,options:['A','B','C','D'],text:'Which fraction is NOT equivalent to 1/3?',explanation:'1/3 is equivalent to 2/6, 3/9, and 4/12. Any fraction created by multiplying the numerator and denominator by the same number is equivalent to 1/3. The fraction shown as option D is different.'}
 ];
 window.TESTS.push({id:'fractions-basics-v1',title:'Grade 4 Math · Fractions Basics',subtitle:'5 questions on equivalent fractions for Grade 4',minutes:15,countdownMinutes:15,color:'green',questions:questions.map((q,i)=>({...q,id:`frac-${i+1}`,image:`test-images/fractions-basics/q${String(i+1).padStart(2,'0')}.png`}))});
})();
