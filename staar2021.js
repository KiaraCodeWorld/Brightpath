// 2021 Grade 4 Mathematics paper answer key, Texas Education Agency.
(() => {
 const specs=[
 ['B','Symmetry'],['J','Fractions'],['C','Place value'],['G','Addition and subtraction'],['A','Fractions'],
 ['G','Decimals'],['5','Data'],['J','Decimals'],['B','Operations'],['F','Geometry'],
 ['A','Division'],['G','Angles'],['D','Data and measurement'],['H','Area'],['86','Division'],
 ['H','Money'],['C','Geometry'],['J','Rounding'],['B','Division'],['H','Decimals'],
 ['A','Money'],['H','Measurement'],['D','Multiplication'],['F','Place value'],['B','Fractions'],
 ['110','Perimeter'],['B','Division'],['H','Fractions'],['D','Measurement'],['H','Decimals'],
 ['A','Angles'],['J','Data'],['B','Geometry'],['J','Patterns']
 ];
 const pages=[8,9,9,10,10,11,12,13,13,13,14,14,15,16,16,17,17,17,18,18,19,19,20,20,21,22,22,23,23,24,25,26,27,27];
 const numeric=new Set([7,15,26]);
 window.TESTS.push({id:'staar-2021-grade4-v1',title:'STAAR Grade 4 Math · 2021',subtitle:'34-question released test',minutes:75,countdownMinutes:75,color:'blue',source:'test-pdfs/staar-2021-grade4.pdf',answerKeyNote:'Answers follow the Texas Education Agency’s 2021 Grade 4 Mathematics paper answer key.',questions:specs.map(([answer,topic],i)=>({
  id:`staar2021-${i+1}`,type:numeric.has(i+1)?'pdf-text':'pdf-single',topic,text:`Question ${i+1}`,sourcePage:pages[i],image:`test-images/staar2021/q${String(i+1).padStart(2,'0')}.png`,answer,options:(i%2===0?['A','B','C','D']:['F','G','H','J']),explanation:'Answer from the Texas Education Agency 2021 Grade 4 Mathematics paper key.'
 }))});
})();
