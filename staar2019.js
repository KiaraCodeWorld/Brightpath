// Texas Education Agency, 2019 Grade 4 Mathematics answer key (paper).
(() => {
 const specs=[
 ['single','A','Place value'],['single','H','Fractions'],['single','B','Decimals'],['single','F','Financial literacy'],['single','C','Division'],
 ['single','F','Angles'],['text','57','Data'],['single','J','Geometry'],['single','B','Fractions'],['single','J','Division'],
 ['single','B','Measurement'],['single','F','Fractions'],['single','C','Area'],['single','G','Fractions'],['text','37','Angles'],
 ['single','H','Division'],['single','D','Place value'],['single','G','Multiplication'],['single','D','Measurement'],['single','F','Decimals'],
 ['single','C','Measurement'],['single','J','Operations'],['single','B','Data'],['single','J','Fractions'],['single','A','Angles'],
 ['text','192','Multiplication'],['single','B','Financial literacy'],['single','H','Fractions'],['single','A','Decimals'],['single','H','Geometry'],
 ['single','D','Patterns'],['single','H','Fractions'],['single','B','Perimeter'],['single','J','Fractions']
 ];
 const pages=[1,2,2,3,3,4,5,6,6,7,7,7,8,8,9,10,10,11,12,12,13,14,15,16,16,17,17,18,18,19,20,21,22,23];
 window.TESTS.push({id:'staar-2019-grade4-v1',title:'2019 STAAR Grade 4 Math',subtitle:'34 questions from the supplied test',minutes:75,countdownMinutes:75,color:'blue',source:'test-pdfs/staar-2019-grade4.pdf',answerKeyNote:'Answers follow the Texas Education Agency’s 2019 Grade 4 Mathematics paper answer key.',questions:specs.map(([kind,answer,topic],i)=>({
   id:`staar2019-${i+1}`,type:`pdf-${kind}`,topic,text:`Question ${i+1}`,image:`test-images/staar2019/q${String(i+1).padStart(2,'0')}.png`,sourcePage:pages[i],answer,
   options:(i%2===0?['A','B','C','D']:['F','G','H','J']),explanation:'Answer from the Texas Education Agency 2019 Grade 4 Mathematics paper key.'
 }))});
})();
