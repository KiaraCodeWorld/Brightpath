// This preview did not include an answer key. Responses were worked independently.
(() => {
 const specs=[
 ['single','B','Multiplication'],['single','B','Multiplication'],['parts',['yes','no'],'Factors',['Multiple of 4? (yes or no)','Multiple of 6? (yes or no)']],['single','B','Patterns'],['single','A','Place value'],
 ['parts',['528','5280','52800','528000'],'Number sense',['First','Second','Third','Fourth']],['single','A','Division'],['single','D','Addition'],['text','1584','Multiplication'],['manual',null,'Division'],
 ['single','C','Fractions'],['single','B','Fractions'],['single','B','Fractions'],['single','C','Fractions'],['single','A','Fractions'],['single','D','Fractions'],['text','3/5','Fractions'],
 ['single','C','Measurement'],['single','C','Measurement'],['single','B','Money'],['text','5','Area'],['text','32','Perimeter'],['single','B','Data'],
 ['single','C','Angles'],['text','30','Angles'],['single','A','Angles'],['single','B','Geometry'],['text','perpendicular','Geometry'],['text','true','Geometry'],['single','C','Geometry']
 ];
 window.TESTS.push({id:'practice1-pdf-v1',title:'Grade 4 Math · Review & Practice',subtitle:'30-question mixed-topic practice',minutes:60,countdownMinutes:60,color:'teal',source:'test-pdfs/practice-test-1.pdf',questions:specs.map(([kind,answer,topic,labels],i)=>({id:`practice1-${i+1}`,type:`pdf-${kind}`,topic,text:`Question ${i+1}`,image:`test-images/practice1/q${String(i+1).padStart(2,'0')}.png`,answer,labels,options:['A','B','C','D'],unit:({9:'plants',21:'feet',22:'meters',25:'degrees'})[i+1],explanation:kind==='manual'?'This open-ended response needs a person to review it.':'Answers were worked independently; the source did not include an answer key.'}))});
})();
