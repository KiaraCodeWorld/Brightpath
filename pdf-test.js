const pdfTest = TESTS.find(item => item.id === 'grade4-pdf-v1');
pdfTest.countdownMinutes = 60;
const isPdfTest = item => !!item && item.questions.some(q=>q.type?.startsWith('pdf-'));
const previousStats=stats;
stats=function(){const topics={};for(const r of history.flatMap(a=>a.results)){if(r.correct===null)continue;const item=topics[r.topic] ||= {correct:0,total:0};item.total++;if(r.correct)item.correct++;}return topics;};
const previousCards = cards;
cards = function(...args){return previousCards(...args).replaceAll('>undefined</span>','>✳</span>');};
const priorAnswerCheck = answeredQuestion, priorGrader = gradeQuestion;
answeredQuestion = function(q,value) {
  if(q.type==='pdf-parts'||q.type==='pdf-manual-parts') return Array.isArray(value) && q.labels.every((_,i)=>String(value[i]??'').trim());
  if(q.type==='pdf-multi') return Array.isArray(value) && value.length>0;
  if(q.type?.startsWith('pdf-')) return String(value??'').trim()!=='';
  return priorAnswerCheck(q,value);
};
gradeQuestion = function(q,value) {
  if(q.type==='pdf-manual' || q.type==='pdf-manual-choice' || q.type==='pdf-manual-parts') return null;
  if(q.type==='pdf-multi') return Array.isArray(value) && value.length===q.answer.length && q.answer.every(a=>value.includes(a));
  if(q.type==='pdf-parts') {
    if(!Array.isArray(value))return false;
    if(q.unordered)return value.length===q.answer.length && (q.answer.every((a,i)=>matchesAnswer(value[i],a)) || (q.answer.length===2 && matchesAnswer(value[0],q.answer[1]) && matchesAnswer(value[1],q.answer[0])));
    return q.answer.every((a,i)=>matchesAnswer(value[i],a,q.acceptedParts?.[i]||[]));
  }
  if(q.type?.startsWith('pdf-')) return matchesAnswer(value,q.answer);
  return priorGrader(q,value);
};
const previousTestPage=testPage, previousResultsPage=resultsPage;
testPage=function(){
  if(!isPdfTest(test))return previousTestPage();
  const q=test.questions[index],value=answers[q.id];
  const count=test.questions.filter(item=>answeredQuestion(item,answers[item.id])).length;
  let controls='';
  if(q.type==='pdf-single'||q.type==='pdf-multi'||q.type==='pdf-manual-choice') controls=`<fieldset class="pdf-choices"><legend>${q.type==='pdf-multi'?'Select all correct answers':'Select one answer'}</legend>${q.options.map(option=>`<label><input data-pdf-answer type="${q.type==='pdf-multi'?'checkbox':'radio'}" name="pdf-answer" value="${option}" ${(q.type==='pdf-multi'?Array.isArray(value)&&value.includes(option):value===option)?'checked':''}> ${option}</label>`).join('')}</fieldset>`;
  else if(q.type==='pdf-parts'||q.type==='pdf-manual-parts') controls=q.labels.map((label,i)=>`<label class="answer-field">${escapeHTML(label)}<input data-pdf-part="${i}" value="${escapeHTML(value?.[i]??'')}" autocomplete="off"></label>`).join('');
  else if(q.type==='pdf-manual') controls=`<label class="answer-field">Your answer <small>Needs review by a parent or teacher</small><textarea data-pdf-text rows="4">${escapeHTML(value??'')}</textarea></label>`;
  else controls=`<label class="answer-field">Your answer ${q.unit?`(${escapeHTML(q.unit)})`:test.id===pdfTest.id?'(dollars)':''}<input data-pdf-text value="${escapeHTML(value??'')}" autocomplete="off"></label>`;
  if(q.id==='staar2019-19')controls=`<p class="muted">For a ruler measurement, print <a href="test-pdfs/staar-2019-grade4.pdf#page=12" target="_blank" rel="noopener">page 12 of the source PDF</a> at 100% scale. The on-screen image is resized.</p>${controls}`;
  if(q.id==='staar2021-13')controls=`<p class="muted">To measure the toy boat, print <a href="test-pdfs/staar-2021-grade4.pdf#page=15" target="_blank" rel="noopener">page 15 of the source PDF</a> at 100% scale. The on-screen image is resized.</p>${controls}`;
  const notes=JSON.parse(localStorage.getItem('brightpath-thinking-'+test.id)||'{}');
  return shell(`<div class="test-top"><button class="text-button" data-action="leave">← Exit practice</button><span>${escapeHTML(test.title)}</span><span class="saved">● Saved on this device</span></div><div class="test-layout"><section class="question-panel"><div class="question-top"><span class="pill">QUESTION ${index+1} OF ${test.questions.length}</span><span class="eyebrow">${escapeHTML(q.topic)}</span></div><div class="question-progress"><i style="width:${(index+1)/test.questions.length*100}%"></i></div><img class="pdf-question" src="${q.image}" alt="${escapeHTML(q.text && q.text!==`Question ${index+1}`?q.text:`Original worksheet question ${index+1}, including any diagram and answer choices`)}"><div class="answer-fields">${controls}</div><details class="thinking"><summary>✎ &nbsp; Show your thinking <small>(optional)</small></summary><textarea data-thinking placeholder="Type your thinking here...">${escapeHTML(notes[q.id]||'')}</textarea></details><div class="question-actions"><button class="button outline" data-action="previous" ${index===0?'disabled':''}>← Back</button>${index<test.questions.length-1?'<button class="button primary" data-action="next">Save & continue →</button>':'<button class="button primary" data-action="submit">Finish test →</button>'}</div></section><aside class="panel navigator"><div class="eyebrow">YOUR PRACTICE</div><h2>Question map</h2><p class="muted">${count} of ${test.questions.length} answered</p><div class="number-grid">${test.questions.map((item,i)=>`<button data-action="jump" data-index="${i}" class="number ${i===index?'current':''} ${answeredQuestion(item,answers[item.id])?'answered':''}" aria-label="Question ${i+1}">${i+1}</button>`).join('')}</div><p class="muted">${test.countdownMinutes} minutes suggested. The timer continues if you leave and does not submit automatically.</p><button class="text-button" data-action="submit">Finish test →</button></aside></div>`,'tests');
};
resultsPage=function(){
  const selectedTest=TESTS.find(item=>item.id===reviewAttempt.testId);
  if(!isPdfTest(selectedTest))return previousResultsPage();
  const a=reviewAttempt,r=a.results[index],q=selectedTest.questions[index];
  const fmt=v=>Array.isArray(v)?v.map((item,i)=>q.labels?`${q.labels[i]}: ${item||'—'}`:item).join(', '):String(v??'Not answered');
  const status=r.correct===null?'Needs review':r.correct?'Correct':r.selected===null?'Unanswered':r.incomplete?'Incomplete':'Incorrect';
  return shell(`<div class="results-intro"><div><div class="eyebrow">PRACTICE COMPLETE ✦</div><h1>Nice work showing up!</h1><p>Review each answer and use your results to guide your practice.${a.total<a.results.length?` ${a.results.length-a.total} question(s) need a person to review them.`:''}</p></div><div class="score"><strong>${a.score}<span> / ${a.total}</span></strong><small>AUTOMATICALLY GRADED</small></div></div><div class="result-layout"><section class="panel review-panel"><div class="panel-heading"><div><div class="eyebrow">QUESTION ${index+1} OF ${a.results.length} / ${escapeHTML(q.topic)}</div><h2>Review your answers</h2></div><span class="badge ${r.correct?'good':'attention'}">${status}</span></div><img class="pdf-question" src="${q.image}" alt="Original worksheet question ${index+1}"><div class="review-answer ${r.correct===null?'':r.correct?'correct':'incorrect'}"><small>YOUR ANSWER</small><strong>${escapeHTML(fmt(r.selected))}</strong></div>${r.correct===null?'<p class="muted">A parent or teacher can review this response. It is not included in the score.</p>':r.correct?'':`<div class="review-answer correct"><small>CORRECT ANSWER</small><strong>${escapeHTML(fmt(q.answer))}</strong></div>`}<p class="muted">Answers were worked from the worksheet; no official answer key was included.</p><div class="question-actions"><button class="button outline" data-action="review-prev" ${index===0?'disabled':''}>← Previous</button><button class="button primary" data-action="review-next" ${index===a.results.length-1?'disabled':''}>Next question →</button></div></section><aside><section class="panel"><h2>Question map</h2><div class="number-grid">${a.results.map((item,i)=>`<button class="number ${i===index?'current':''}" data-action="review-jump" data-index="${i}">${i+1}</button>`).join('')}</div></section><section class="panel topic-panel"><h2>Topics to practice</h2>${topicMarkup()}<button class="text-button" data-action="progress">See all progress →</button></section></aside></div>`,'progress');
};
const resultsWithWeek1=resultsPage;
resultsPage=function(){
  const html=resultsWithWeek1();
  const selectedTest=TESTS.find(t=>t.id===reviewAttempt.testId);
  if(selectedTest?.answerKeyNote)return html.replace('Answers were worked from the worksheet; no official answer key was included.',escapeHTML(selectedTest.answerKeyNote));
  if(reviewAttempt.testId!=='sunshine-week-1-v1')return html;
  const q=TESTS.find(t=>t.id===reviewAttempt.testId).questions[index];
  return html.replace('<p class="muted">Answers were worked from the worksheet; no official answer key was included.</p>',`<div class="explanation"><span>✦</span><div><strong>Let's work it out</strong><p>${escapeHTML(q.explanation)}</p></div></div><p class="muted">Answers were worked independently; the worksheet has no answer key.</p>`).replace(`alt="Original worksheet question ${index+1}"`,`alt="${escapeHTML(q.text)}"`);
};
const beforeStructuredTest=testPage, beforeStructuredResults=resultsPage;
function structuredContent(q) {
  const image=q.diagram?`<figure class="structured-diagram"><img src="${escapeHTML(q.diagram)}" alt="${escapeHTML(q.diagramAlt)}"></figure>`:'';
  const clockHint=q.id==='w7-7'?'<p class="muted">Describe where each hand should point on the counterclockwise watch. A person will review your answer.</p>':'';
  return `<h1 class="question-title">${escapeHTML(q.text)}</h1>${image}${clockHint}`;
}
testPage=function(){const html=beforeStructuredTest();const q=test.questions[index];if(!q.structured)return html;return html.replace(/<img class="pdf-question"[^>]*>/,structuredContent(q));};
resultsPage=function(){const html=beforeStructuredResults();const t=TESTS.find(item=>item.id===reviewAttempt.testId);const q=t?.questions[index];if(!q?.structured)return html;return html.replace(/<img class="pdf-question"[^>]*>/,structuredContent(q)).replace('<p class="muted">Answers were worked from the worksheet; no official answer key was included.</p>',`<div class="explanation"><span>✦</span><div><strong>Let's work it out</strong><p>${escapeHTML(q.explanation)}</p></div></div><p class="muted">Answers were worked independently; the worksheet has no answer key.</p>`);};
root.addEventListener('input',e=>{
  if(screen!=='test'||!isPdfTest(test))return;
  const q=test.questions[index],target=e.target;
  if(target.matches('[data-pdf-answer]')){
    if(q.type==='pdf-multi')answers[q.id]=Array.from(root.querySelectorAll('[data-pdf-answer]:checked'),el=>el.value);
    else answers[q.id]=target.value;
  } else if(target.matches('[data-pdf-part]')){
    const parts=Array.isArray(answers[q.id])?answers[q.id]:q.labels.map(()=> '');parts[Number(target.dataset.pdfPart)]=target.value;answers[q.id]=parts;
  } else if(target.matches('[data-pdf-text]'))answers[q.id]=target.value;
  else return;
  localStorage.setItem('brightpath-draft-'+test.id,JSON.stringify(answers));
});
render();
