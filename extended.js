// Extended answer types for converted worksheet questions.
const originalTestPage = testPage;
const originalResultsPage = resultsPage;
const normalizeAnswer = value => String(value ?? '').toLowerCase().trim().replace(/\s+/g,'').replace(/^\$/,'').replace(/\.0+$/,'');
function matchesAnswer(value, expected, alternatives = []) {
  const input = normalizeAnswer(value).replace(/,/g,'');
  if (!input) return false;
  return [expected, ...alternatives].some(x => {
    const target = normalizeAnswer(x).replace(/,/g,'');
    if (input === target) return true;
    const numeric = s => /^-?\d+(?:\.\d+)?$/.test(s);
    if (numeric(input) && numeric(target)) return Number(input) === Number(target);
    const fraction = s => { const m=/^(\d+)\/(\d+)$/.exec(s); return m && Number(m[2]) ? Number(m[1])/Number(m[2]) : null; };
    const a=fraction(input), b=fraction(target);
    return a!==null && b!==null && Math.abs(a-b)<1e-10;
  });
}
function answeredQuestion(q, value) {
  if (q.type === 'parts') return Array.isArray(value) && value.every(v => String(v ?? '').trim() !== '');
  if (q.type === 'text') return String(value ?? '').trim() !== '';
  return value !== undefined && value !== null;
}
function gradeQuestion(q, value) {
  if (q.type === 'parts') return Array.isArray(value) && q.answer.every((v,i) => matchesAnswer(value[i],v));
  if (q.type === 'text') return matchesAnswer(value,q.answer,q.accepted);
  return value === q.answer;
}
testPage = function() {
  if (!test.questions.some(q => q.type)) return originalTestPage();
  const q = test.questions[index], value = answers[q.id], count = test.questions.filter(item => answeredQuestion(item,answers[item.id])).length;
  const fields = q.type === 'parts' ? q.labels.map((label,i)=>q.id==='w2-7' && i===1 ? `<fieldset class="direction"><legend>Direction</legend>${['ahead','behind'].map(v=>`<label><input type="radio" name="direction" data-part="1" value="${v}" ${value?.[1]===v?'checked':''}> ${v}</label>`).join('')}</fieldset>` : `<label class="answer-field">${escapeHTML(label)}<input data-part="${i}" value="${escapeHTML(value?.[i] ?? '')}" autocomplete="off"></label>`).join('') : `<label class="answer-field">Your answer ${q.unit ? `(${escapeHTML(q.unit)})` : ''}<input data-part="0" value="${escapeHTML(value ?? '')}" autocomplete="off"></label>`;
  const diagram = q.id === 'w2-7' ? `<figure class="question-diagram"><svg viewBox="0 0 240 240" role="img" aria-label="Spinner with three equal sections: orange, blue and red"><path d="M120 120 L120 15 A105 105 0 0 0 29 172 Z" fill="#ff9128" stroke="#102c4c" stroke-width="3"/><path d="M120 120 L120 15 A105 105 0 0 1 211 172 Z" fill="#3598ed" stroke="#102c4c" stroke-width="3"/><path d="M120 120 L211 172 A105 105 0 0 1 29 172 Z" fill="#ff5260" stroke="#102c4c" stroke-width="3"/><text x="47" y="101">Orange</text><text x="151" y="101">Blue</text><text x="105" y="183">Red</text><path d="M120 120 L120 54" stroke="#102c4c" stroke-width="7"/><path d="M108 64 L120 43 L132 64 Z" fill="#102c4c"/><circle cx="120" cy="120" r="8" fill="white" stroke="#102c4c" stroke-width="4"/></svg></figure>` : q.id === 'w2-8' ? `<figure class="question-diagram"><img src="test-images/week2/balance.png" alt="A balance scale with three pencil sharpeners and two one-gram blocks on one side, and a 100-gram weight and a one-gram block on the other."></figure>` : '';
  return shell(`<div class="test-top"><button class="text-button" data-action="leave">← Exit practice</button><span>${escapeHTML(test.title)}</span><span class="saved">● Answers saved on this device</span></div><div class="test-layout"><section class="question-panel"><div class="question-top"><span class="pill">QUESTION ${index+1} OF ${test.questions.length}</span><span class="eyebrow">${escapeHTML(q.topic)}</span></div><div class="question-progress"><i style="width:${(index+1)/test.questions.length*100}%"></i></div><h1 class="question-title">${escapeHTML(q.text)}</h1>${diagram}<p class="muted">Enter your answer${q.type==='parts'?'s':''} below.</p><div class="answer-fields">${fields}</div><details class="thinking"><summary>✎ &nbsp; Show your thinking <small>(optional)</small></summary><textarea data-thinking placeholder="Type your thinking here...">${escapeHTML(JSON.parse(localStorage.getItem('brightpath-thinking-'+test.id)||'{}')[q.id]||'')}</textarea></details><a class="text-button" href="test-pdfs/week-2.pdf#page=${index<5?1:2}" target="_blank" rel="noopener">View original worksheet ↗</a><div class="question-actions"><button class="button outline" data-action="previous" ${index===0?'disabled':''}>← Back</button>${index<test.questions.length-1?'<button class="button primary" data-action="next">Save & continue →</button>':'<button class="button primary" data-action="submit">Finish test →</button>'}</div></section><aside class="panel navigator"><div class="eyebrow">YOUR PRACTICE</div><h2>Question map</h2><p class="muted">${count} of ${test.questions.length} answered</p><div class="number-grid">${test.questions.map((item,i)=>`<button data-action="jump" data-index="${i}" class="number ${i===index?'current':''} ${answeredQuestion(item,answers[item.id])?'answered':''}">${i+1}</button>`).join('')}</div><div class="navigator-note">✦ <strong>Take your time.</strong><br>You can return to any question before finishing.</div><button class="text-button" data-action="submit">Finish test →</button></aside></div>`,'tests');
};
resultsPage = function() {
  const a=reviewAttempt, q=TESTS.find(t=>t.id===a.testId)?.questions[index], result=a.results[index];
  if (!q?.type) return originalResultsPage();
  const display = value => Array.isArray(value) ? value.map((v,i)=>`${q.labels[i]}: ${v || '—'}`).join(' · ') : String(value ?? 'Not answered');
  return shell(`<div class="results-intro"><div><div class="eyebrow">PRACTICE COMPLETE ✦</div><h1>Nice work showing up!</h1><p>Every answer is a chance to learn something new.</p></div><div class="score"><strong>${a.score}<span> / ${a.total}</span></strong><small>QUESTIONS CORRECT</small></div></div><div class="result-layout"><section class="panel review-panel"><div class="panel-heading"><div><div class="eyebrow">QUESTION ${index+1} OF ${a.total} / ${escapeHTML(q.topic)}</div><h2>Review your answers</h2></div><span class="badge ${result.correct?'good':'attention'}">${result.correct?'✓ Correct':result.selected===null?'– Unanswered':'× Incorrect'}</span></div><h3 class="review-question">${escapeHTML(q.text)}</h3><div class="review-answer ${result.correct?'correct':'incorrect'}"><small>YOUR ANSWER</small><strong>${escapeHTML(display(result.selected))}</strong></div>${result.correct?'':`<div class="review-answer correct"><small>CORRECT ANSWER</small><strong>${escapeHTML(display(q.answer))}</strong></div>`}<div class="explanation"><span>✦</span><div><strong>Let's work it out</strong><p>${escapeHTML(q.explanation)}</p></div></div><div class="question-actions"><button class="button outline" data-action="review-prev" ${index===0?'disabled':''}>← Previous</button><button class="button primary" data-action="review-next" ${index===a.total-1?'disabled':''}>Next question →</button></div></section><aside><section class="panel"><h2>Question map</h2><div class="number-grid">${a.results.map((r,i)=>`<button class="number ${i===index?'current':''} ${r.correct?'result-correct':r.selected===null?'':'result-wrong'}" data-action="review-jump" data-index="${i}">${i+1}</button>`).join('')}</div></section><section class="panel topic-panel"><h2>Topics to practice</h2>${topicMarkup()}<button class="text-button" data-action="progress">See all progress →</button></section></aside></div>`,'progress');
};
root.addEventListener('input', e => {
  if (e.target.matches('[data-thinking]') && screen === 'test') { const key='brightpath-thinking-'+test.id; const notes=JSON.parse(localStorage.getItem(key)||'{}'); notes[test.questions[index].id]=e.target.value; localStorage.setItem(key,JSON.stringify(notes)); return; }
  if (!e.target.matches('[data-part]') || screen !== 'test') return;
  const q=test.questions[index], value=e.target.value;
  if (q.type==='parts') { const parts=Array.isArray(answers[q.id]) ? answers[q.id] : q.labels.map(()=> ''); parts[Number(e.target.dataset.part)]=value; answers[q.id]=parts; }
  else answers[q.id]=value;
  localStorage.setItem('brightpath-draft-'+test.id,JSON.stringify(answers));
});
root.addEventListener('click', e => {
  const el=e.target.closest('[data-action="submit"]');
  if (!el || screen!=='test' || !test.questions.some(q=>q.type)) return;
  e.stopImmediatePropagation();
  const unanswered=test.questions.filter(q=>!answeredQuestion(q,answers[q.id])).length;
  if(!confirm(unanswered ? `${unanswered} question(s) are incomplete. Finish anyway?` : 'Finish this practice and see your results?')) return;
  const results=test.questions.map(q=>({id:q.id,topic:q.topic,selected:answers[q.id]??null,incomplete:!answeredQuestion(q,answers[q.id]),correct:gradeQuestion(q,answers[q.id])}));
  const attempt={id:Date.now().toString(),testId:test.id,title:test.title,date:new Date().toISOString(),results,flags:getFlags(),thinking:JSON.parse(localStorage.getItem('brightpath-thinking-'+test.id)||'{}'),score:results.filter(r=>r.correct===true).length,total:results.filter(r=>r.correct!==null).length};
  history.push(attempt);localStorage.setItem(KEY,JSON.stringify(history));localStorage.removeItem('brightpath-draft-'+test.id);localStorage.removeItem('brightpath-timer-'+test.id);localStorage.removeItem('brightpath-timer-alerts-'+test.id);localStorage.removeItem('brightpath-thinking-'+test.id);localStorage.removeItem('brightpath-flags-'+test.id);reviewAttempt=attempt;index=0;screen='results';render();
}, true);
function getFlags(){return JSON.parse(localStorage.getItem('brightpath-flags-'+test.id)||'{}');}
root.addEventListener('click', e=>{
  const button=e.target.closest('[data-flag-question]');
  if(!button || screen!=='test')return;
  const flags=getFlags(), id=test.questions[index].id;
  if(flags[id])delete flags[id];else flags[id]=true;
  localStorage.setItem('brightpath-flags-'+test.id,JSON.stringify(flags));
  render();
});
// Capture the attempt's flags and reset its timer after a sample test submits.
root.addEventListener('click', e=>{
  if(!e.target.closest('[data-action="submit"]') || screen!=='results' || !test || test.questions.some(q=>q.type))return;
  reviewAttempt.flags=getFlags();
  localStorage.setItem(KEY,JSON.stringify(history));
  localStorage.removeItem('brightpath-flags-'+test.id);
  localStorage.removeItem('brightpath-timer-'+test.id);
  localStorage.removeItem('brightpath-timer-alerts-'+test.id);
  render();
});
// Elapsed time is informational; leaving and returning continues the same attempt.
const originalRender = render;
render = function() {
  originalRender();
  if (screen === 'results' && reviewAttempt) {
    const map=root.querySelector('.number-grid');
    if(map) {
      map.querySelectorAll('[data-action="review-jump"]').forEach((button,i)=>{
        const result=reviewAttempt.results[i], status=result.correct===null?'manual':result.correct?'correct':result.selected===null?'unanswered':result.incomplete?'incomplete':'incorrect';
        const mark=status==='manual'?'?':status==='correct'?'✓':status==='incorrect'?'×':status==='incomplete'?'!':'–';
        button.classList.add('review-map-item','status-'+status);
        button.setAttribute('aria-label',`Question ${i+1}: ${status}${i===index?', currently viewing':''}`);
        button.innerHTML=`<span>${i+1}</span><span class="map-mark" aria-hidden="true">${mark}</span>`;
        if(reviewAttempt.flags?.[result.id])button.insertAdjacentHTML('beforeend','<span class="map-flag" aria-hidden="true">⚑</span>');
      });
      const panel=map.parentElement;
      if(!panel.querySelector('.review-map-legend'))map.insertAdjacentHTML('afterend','<div class="review-map-legend"><span><b class="legend-correct">✓</b> Correct</span><span><b class="legend-incorrect">×</b> Incorrect</span><span><b>!</b> Incomplete</span><span><b class="legend-unanswered">–</b> Unanswered</span><span><b>?</b> Needs review</span><span><b>⚑</b> Flagged</span></div>');
    }
  }
  if (screen !== 'test') return;
  const flags=getFlags(), current=test.questions[index], navigator=root.querySelector('.navigator');
  if(navigator){
    const map=navigator.querySelector('.number-grid');
    map?.querySelectorAll('[data-action="jump"]').forEach((button,i)=>{
      if(flags[test.questions[i].id]){button.classList.add('is-flagged');button.insertAdjacentHTML('beforeend','<span class="map-flag" aria-hidden="true">⚑</span>');button.setAttribute('aria-label',`Question ${i+1}, flagged for review`);}
    });
    const control=document.createElement('button');control.type='button';control.className='flag-control';control.dataset.flagQuestion='true';control.setAttribute('aria-pressed',String(!!flags[current.id]));control.textContent=flags[current.id]?'⚑  Flagged for review':'⚐  Flag this question';
    map?.insertAdjacentElement('afterend',control);
  }
  const key='brightpath-timer-'+test.id;
  let started=Number(localStorage.getItem(key));
  if (!started) { started=Date.now();localStorage.setItem(key,String(started)); }
  const top=root.querySelector('.test-top');
  if (top) { prepareTimerAlertSound();const timer=document.createElement('span');timer.className='practice-timer';timer.dataset.started=started;timer.dataset.lastSeconds='';timer.setAttribute('aria-label','Time remaining');top.append(timer);updateTimer(); }
};
function formatTimer(seconds){return String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0');}
let timerAudioContext;
function prepareTimerAlertSound(){
  try { const AudioContext=window.AudioContext||window.webkitAudioContext;if(!AudioContext)return;timerAudioContext??=new AudioContext();if(timerAudioContext.state==='suspended')timerAudioContext.resume(); } catch (_) {}
}
function playTimerAlert(){
  try { prepareTimerAlertSound();const context=timerAudioContext;if(!context||context.state!=='running')return;const oscillator=context.createOscillator(), gain=context.createGain();oscillator.frequency.value=880;gain.gain.setValueAtTime(.08,context.currentTime);gain.gain.exponentialRampToValueAtTime(.001,context.currentTime+.28);oscillator.connect(gain).connect(context.destination);oscillator.start();oscillator.stop(context.currentTime+.28); } catch (_) {}
}
function announceTimerAlert(seconds){
  const key='brightpath-timer-alerts-'+test.id, alerts=JSON.parse(localStorage.getItem(key)||'{}'), label=seconds===3600?'1 hour remaining':seconds===1800?'30 minutes remaining':'15 minutes remaining';
  if(alerts[seconds])return;
  alerts[seconds]=true;localStorage.setItem(key,JSON.stringify(alerts));playTimerAlert();
  const announcement=document.createElement('div');announcement.className='timer-announcement';announcement.setAttribute('role','status');announcement.textContent=`Timer alert: ${label}.`;root.append(announcement);setTimeout(()=>announcement.remove(),1000);
}
function updateTimer(){const timer=root.querySelector('.practice-timer');if(!timer)return;const elapsed=Math.max(0,Math.floor((Date.now()-Number(timer.dataset.started))/1000));const countdown=test?.countdownMinutes||0;const seconds=countdown?Math.max(0,countdown*60-elapsed):elapsed;const last=timer.dataset.lastSeconds===''?null:Number(timer.dataset.lastSeconds);timer.textContent='◷ '+formatTimer(seconds)+(countdown?(seconds?' remaining':' — time is up'):' elapsed');timer.classList.toggle('time-low',!!countdown && seconds<=300);if(countdown){[3600,1800,900].forEach(mark=>{if(countdown>=mark&&((last===null&&seconds>=mark-2)||(last!==null&&last>mark&&seconds<=mark)))announceTimerAlert(mark);});}timer.dataset.lastSeconds=String(seconds);}
setInterval(updateTimer,1000);
render();
