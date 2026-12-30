// Grade 4 Fractions · Basics practice test with visual fraction concepts
(() => {
 const specs=[
 ['single','C','Identifying fractions'],
 ['single','B','Comparing fractions'],
 ['single','A','Adding fractions'],
 ['single','D','Simplifying fractions'],
 ['single','C','Fraction word problems']
 ];
 window.TESTS.push({id:'fractions-basics-v1',title:'Grade 4 Math · Fractions Basics',subtitle:'5-question practice on fraction fundamentals',minutes:15,countdownMinutes:15,color:'green',questions:specs.map(([kind,answer,topic],i)=>({
   id:`frac-${i+1}`,type:`${kind}`,topic,text:`Question ${i+1}`,image:`test-images/fractions-basics/q${String(i+1).padStart(2,'0')}.png`,answer,
   options:['A','B','C','D'],explanation:'Refer to the visual guide for the correct answer.'
 }))});
})();
