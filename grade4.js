// Answers independently worked from the supplied worksheet; no answer key was supplied.
(() => {
  const specs = [
    ['single','B','Decimals'],['single','C','Time'],['single','B','Data'],['single','D','Geometry'],
    ['parts',['B','A'],'Decimals',['4 and 7/100','4 and 7/10']],['single','C','Division'],['single','C','Place value'],['multi',['A','C'],'Geometry'],
    ['single','B','Money'],['single','B','Angles'],['parts',['A','B'],'Fractions',['Apples or bananas','Oranges']],['single','D','Measurement'],
    ['multi',['A','C'],'Fractions'],['text','6.25','Money'],['single','C','Measurement'],['single','C','Decimals'],
    ['single','D','Patterns'],['single','B','Decimals'],['multi',['A','C'],'Data'],['single','C','Estimation'],
    ['single','A','Rounding'],['single','D','Multiplication'],['parts',['A','B'],'Geometry',['Rectangle X','Rectangle Y']],['single','B','Division'],
    ['single','C','Data'],['single','A','Multiplication'],['parts',['B','C','A'],'Angles',['Triangle JKL','Triangle DEF','Triangle MNP']],['single','B','Money'],
    ['single','C','Fractions'],['parts',['more than','less than'],'Fractions',['Animals','Flowers']],['single','D','Geometry'],['single','A','Place value']
  ];
  const options = {8:'ABCDE',13:'ABCDE',19:'ABCDE'};
  window.TESTS.push({id:'grade4-pdf-v1',title:'Grade 4 Math · Skills Assessment',subtitle:'32-question mixed-topic assessment',minutes:60,color:'blue',source:'test-pdfs/grade4-math-practice.pdf',questions:specs.map(([kind,answer,topic,labels],i)=>({
    id:`grade4-${i+1}`,type:`pdf-${kind}`,topic,text:`Question ${i+1}`,image:`test-images/grade4/q${String(i+1).padStart(2,'0')}.png`,answer,labels,
    options:(options[i+1]||'ABCD').split(''),explanation:'Review the original question and the correct response shown above.'
  }))});
})();
