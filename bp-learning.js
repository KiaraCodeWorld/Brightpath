(() => {
  const examples = [
    [/decimal/, 'Line up the decimal points. Compare 0.6 and 0.54 by writing 0.60. Sixty hundredths is greater than 54 hundredths.'],
    [/fraction/, 'Draw equal bars. Shade half of one and two fourths of the other. They cover the same length, so ½ = 2/4.'],
    [/angle/, 'Compare the opening with a square corner. A smaller angle is acute, exactly 90° is right, and a wider angle below 180° is obtuse.'],
    [/perimeter|area/, 'For a 3 by 5 garden, the fence goes around it, so add 3 + 5 + 3 + 5 = 16 units. Covering it takes 3 × 5 = 15 square units.'],
    [/time|clock/, 'Count minutes in jumps. From 2:45 to 3:00 is 15 minutes. Another 20 minutes gets to 3:20, so 35 minutes passed.'],
    [/percent/, 'Percent means out of 100. A 25% discount takes off one quarter. On $20 that saves $5, leaving $15.'],
    [/money|financial/, 'Keep dollars and cents lined up. To find change from $5 for a $3.75 item, count up 25¢ to $4 and another $1 to $5.'],
    [/probability/, 'Count the equally likely outcomes, then the winning ones. With 2 red and 3 blue beads, the chance of red is 2 out of 5.'],
    [/venn|logic/, 'Draw two overlapping circles. Put items in both groups in the middle first. Count each item just once.'],
    [/data/, 'Read the scale before counting. If one picture means 4 books, three pictures stand for 12 books.'],
    [/measur/, 'Write units next to each number. Convert before adding. Two feet and 3 inches is 24 + 3 = 27 inches.'],
    [/round|estimat/, 'Find the two nearest tens. 47 is three away from 50 and seven from 40, so it rounds to 50.'],
    [/place|number/, 'Read each digit by its place. In 3,042 the 4 stands for four tens, or 40. The zero holds the hundreds place.'],
    [/pattern/, 'Look at consecutive terms. For 4, 7, 10 the change is +3 each time. Add 3 again to predict 13.'],
    [/divis/, 'Share 24 counters among 6 groups. Each gets 4. Check by multiplying 6 × 4 = 24.'],
    [/factor|multipli/, 'Draw 3 rows of 4 dots. You have 12 dots, so 3 and 4 are factors of 12.'],
    [/symmetry/, 'Imagine folding the shape along the line. Both halves must match exactly. A square has four such folds.'],
    [/geometry/, 'Look for parallel sides and square corners. A rectangle has four right angles even when you turn it sideways.'],
    [/equation|operation|addition/, 'Use the opposite operation to check. If 26 + □ = 40, subtract 26 from 40 to get 14. Check 26 + 14 = 40.']
  ];
  function example(topic) {
    return examples.find(([pattern]) => pattern.test(topic.toLowerCase()))?.[1]
      || 'Draw what you know. Label the missing amount with a box. Check that your answer fits the story.';
  }

  function priorities() {
    return Object.entries(stats()).sort(([,a],[,b]) =>
      (b.total-b.correct) - (a.total-a.correct) || a.correct/a.total - b.correct/b.total);
  }

  topicMarkup = function () {
    const topics = priorities();
    if (!topics.length) return '<p class="muted">Finish a practice to unlock your skill review.</p>';
    const rows = topics.map(([topic,score]) => {
      const attempt = [...history].reverse().find(a => TESTS.some(t => t.id === a.testId) &&
        a.results.some(r => r.topic === topic && r.correct === false));
      const jump = attempt ? attempt.results.findIndex(r => r.topic === topic && r.correct === false) : -1;
      const action = attempt ? '<button class="text-button" data-revisit="'+escapeHTML(attempt.id)+'" data-step="'+jump+'">Review →</button>' : '✓';
      return '<div class="skill-row"><div><strong>'+escapeHTML(topic)+'</strong><small>'+score.correct+' of '+score.total+' correct</small></div>'+action+'</div>';
    });
    const more = screen === 'progress' && rows.length > 3 ?
      '<details class="more-skills"><summary>Show '+(rows.length-3)+' more topics</summary>'+rows.slice(3).join('')+'</details>' : '';
    return rows.slice(0,3).join('') + more;
  };

  function draftCount(item) {
    const draft = JSON.parse(localStorage.getItem('brightpath-draft-'+item.id) || '{}');
    return item.questions.filter(q => answeredQuestion(q,draft[q.id])).length;
  }

  home = function () {
    const items = availableTests();
    const current = items.find(item => draftCount(item) > 0);
    const latest = history.at(-1);
    const action = current ? 'data-action="start" data-id="'+escapeHTML(current.id)+'"' : 'data-action="sunshine"';
    const title = current ? 'Keep practicing' : 'Start with a short challenge';
    const detail = current ? escapeHTML(current.title)+' · '+draftCount(current)+' of '+current.questions.length+' answered' :
      'Choose a Sunshine Math puzzle set and work at your own pace.';
    const insight = latest ? '<strong>'+latest.score+' / '+latest.total+' correct</strong><p>'+escapeHTML(latest.title)+'</p><button class="text-button" data-action="review" data-attempt="'+escapeHTML(latest.id)+'">Review answers →</button>' :
      '<p>Finish a set to see your score and review each answer together.</p>';
    return shell('<section class="learning-hero"><div><b>GRADE 4 MATH</b><h1>'+title+'</h1><p>'+detail+'</p><button class="button primary" '+action+'>'+(current?'Continue practice':'Choose a challenge')+' →</button></div><img src="learning-scene.png" alt=""></section>'+
      '<div class="learning-grid">'+['sunshine','tests'].map((group,i) => {
        const count = items.filter(t => isSunshineTest(t) === !i).length;
        return '<button class="path-tile" data-action="'+group+'"><img src="learning-'+i+'.png" alt=""><span><strong>'+(i?'Math tests':'Sunshine Math')+'</strong><small>'+count+(i?' longer tests · Skills and STAAR':' short sets · Logic and puzzles')+'</small></span>→</button>';
      }).join('')+'</div><div class="learning-grid"><section class="panel"><div class="panel-heading"><h2>Skills to revisit</h2><button class="text-button" data-action="progress">All topics →</button></div>'+topicMarkup()+'</section>'+
      '<section class="panel family"><h2>Latest practice</h2>'+insight+'<hr><b>Talk it through together</b><p>Ask your child, “How could you check that answer a different way?”</p></section></div>');
  };

  const baseLibrary = testsPage;
  testsPage = function(group) {
    const page = document.createElement('template');
    page.innerHTML = baseLibrary(group);
    const library = page.content;
    library.querySelector('.section-head')?.remove();
    library.querySelector('.page-intro p').textContent = group === 'sunshine' ?
      'Short puzzle sets. Try drawing a picture or explaining your steps.' :
      'Choose a skills review or a released STAAR test. You can pause and come back on this device.';
    for (const card of library.querySelectorAll('.test-card')) {
      const button = card.querySelector('[data-action="start"]');
      const item = availableTests().find(t => t.id === button.dataset.id);
      const count = draftCount(item);
      card.querySelector('.card-art').innerHTML = '<img src="learning-'+(isSunshineTest(item)?0:1)+'.png" alt="">';
      card.querySelector('.eyebrow').textContent = count ? count+' of '+item.questions.length+' answered' :
        isSunshineTest(item) ? 'Puzzle set' : item.title.includes('STAAR') ? 'Released test' : 'Skills practice';
      if (count) button.textContent = 'Continue →';
    }
    return page.innerHTML;
  };

  root.addEventListener('click', e => {
    const jump = e.target.closest('[data-revisit]');
    if (jump) {
      reviewAttempt = history.find(a => String(a.id) === jump.dataset.revisit);
      index = Number(jump.dataset.step);
      screen = 'results';
      render();
    }
    if (e.target.closest('[data-check-work]')) {
      const q = test.questions[index];
      const value = answers[q.id];
      const feedback = root.querySelector('.coach-feedback');
      const complete = answeredQuestion(q,value);
      const correct = complete ? gradeQuestion(q,value) : null;
      const help = root.querySelector('.week2-help');
      if (help) {
        help.hidden = !complete || correct !== false;
        if (!help.hidden) help.open = true;
      }
      feedback.textContent = !complete ? 'Complete your answer first.' :
        correct === null ? 'Ask a grown-up to review your reasoning.' :
        correct ? 'Correct! Can you explain why?' :
        help ? 'Want a clue? Choose how to get help below.' : 'Try again. Open the example for a clue.';
    }
  });
  function clearFeedback() {
    const feedback = root.querySelector('.coach-feedback');
    if (feedback) feedback.textContent = '';
  }
  root.addEventListener('input',clearFeedback);
  root.addEventListener('change',clearFeedback);

  const originalRender = render;
  render = function () {
    originalRender();
    const panel = root.querySelector('.question-panel');
    if (screen === 'test' && panel) {
      const q = test.questions[index];
      const actions = panel.querySelector('.question-actions');
      actions?.insertAdjacentHTML('beforebegin','<div class="coach"><details><summary>See a similar example</summary><p>'+escapeHTML(example(q.topic))+'</p></details><button class="button outline" data-check-work>Check my work</button><strong role="status" class="coach-feedback"></strong></div>');
    }
    if (screen === 'results' && reviewAttempt) {
      const q = TESTS.find(t => t.id === reviewAttempt.testId)?.questions[index];
      const review = root.querySelector('.review-panel');
      if (!q || !review) return;
      const worked = q.explanation && !/original question|answer key|paper key|worked independently/i.test(q.explanation);
      if (!review.querySelector('.explanation') || !worked) {
        review.querySelector('.explanation')?.remove();
        review.querySelector('.question-actions')?.insertAdjacentHTML('beforebegin',
          '<div class="explanation"><div><strong>'+(worked?'How it works':'Try a similar example')+'</strong><p>'+escapeHTML(worked?q.explanation:example(q.topic))+'</p></div></div>');
      }
    }
  };
  render();
})();
