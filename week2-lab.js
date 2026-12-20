// Each frame pairs a concrete model with one reasoning step.
(() => {
  function strip(total, filled, label, color = '#197b72') {
    const tiles = Array.from({length:total}, (_,i) =>
      '<i style="--delay:'+i*35+'ms;background:'+(i<filled?color:'#dce4ef')+'"></i>').join('');
    const shape = label.includes('¢') || label.includes('$') ? ' coins' : '';
    return '<div class="lab-strip'+shape+'" aria-hidden="true">'+tiles+'</div><strong>'+label+'</strong>';
  }
  function sequence(...items) {
    return '<div class="lab-line">'+items.map((item,i) =>
      '<span style="--delay:'+i*130+'ms">'+item+'</span>').join('')+'</div>';
  }
  const lessons = {
    'w2-1': [
      ['Build one inch',strip(2,2,'½ inch + ½ inch = 1 inch'),'Each green piece takes one month to grow. Count the pieces in a whole inch.'],
      ['Stretch to a foot',strip(12,12,'12 inches × 2 months = 24 months'),'A foot has 12 inches. Each block now stands for one whole inch, so count two months for every block.'],
      ['Turn months into years',sequence('12 months','+','12 months'),'Each group of 12 months is one year. Two groups take 2 years.']
    ],
    'w2-2': [
      ['Split the allowance',strip(12,6,'$6 = twelve 50¢ coins'),'50% means half. Put the six green coins in the bank. The gray coins stay outside.'],
      ['Look inside the bank',strip(6,6,'6 × 50¢ = $3'),'Only these six coins are in the bank. Robert takes half of this smaller amount. How many coins will stay?'],
      ['Count what stays',strip(6,3,'3 × 50¢ = $1.50'),'Three coins come out and three stay. Taking half of the $3 leaves $1.50.']
    ],
    'w2-3': [
      ['Spot the jump',sequence('95','−9 →','86','−9 →','77'),'Compare neighbors with no blank between them. Both jumps go down by 9.'],
      ['Fill the first gap',sequence('113','104','95'),'Subtract 10 from 113 to get 103, then add 1 back. Another jump of 9 lands on 95.'],
      ['Check both other gaps',sequence('77','68','59','50','41'),'77 − 9 = 68 and 59 − 9 = 50. The three blanks in order are 104, 68 and 50.']
    ],
    'w2-4': [
      ['Pair the ends',sequence('1 + 6','2 + 5','3 + 4'),'Try 1 through 6 first. Match the smallest with the biggest. Each pair makes 7, so the total is 3 × 7 = 21.'],
      ['Get close to 1,000',sequence('1 + 40','2 + 39','…','20 + 21'),'Try 40 numbers. There are 20 pairs of 41. That makes 820, still 180 short.'],
      ['Add the next four',sequence('820','861','903','946','990'),'Add 41, then 42, then 43, then 44. The running total is 990. Is that over 1,000 yet?'],
      ['Cross the line',sequence('990','+ 45','1,035'),'44 left us below 1,000. Adding 45 takes us over for the first time. The question asks for the last number added, so answer 45.']
    ],
    'w2-5': [
      ['Move the hour hand',sequence('1:45','2:45','3:45','4:45','5:45'),'Four one-hour jumps take us to 5:45 pm. We still have 27 minutes to add.'],
      ['Stop at the next hour',strip(27,15,'5:45 pm → 6:00 pm'),'Each block is a minute. We need 60 − 45 = 15 green minutes to reach 6:00. How many gray minutes remain?'],
      ['Use the leftover minutes',strip(12,12,'27 − 15 = 12 minutes'),'The 12 leftover minutes are green now. Add them to 6:00 pm. The movie ends at 6:12 pm.']
    ],
    'w2-6': [
      ['Line up from youngest to oldest',sequence('Patsy','Maria','Kenyada'),'Maria is older than Patsy, so she goes to the right of Patsy. Kenyada is older still.'],
      ['Find the space for Colleen',sequence('Patsy','Colleen','Maria','Kenyada'),'Colleen is older than Patsy but younger than Maria. Only one spot fits both clues.'],
      ['Match ages in order',sequence('Patsy · 8','Colleen · 9','Maria · 10','Kenyada · 11'),'Start with 8 at the youngest end. Follow the names on the answer boxes, starting with Maria, age 10.']
    ],
    'w2-7': [
      ['Share 30 spins equally',sequence('🔵 10','🔴 10','🟠 10'),'All three sections are the same size. We expect about 30 ÷ 3 = 10 spins of each color. Real spins can vary.'],
      ['Turn spins into moves',sequence('Blue +10','Red +20','Orange −10'),'Blue adds one space each time. Red adds two each time. Orange takes one away each time.'],
      ['Cancel opposite moves',sequence('<s>+10</s>','+20','<s>−10</s>'),'Ten forward and ten back cancel. Red leaves you about 20 spaces ahead of the start.']
    ],
    'w2-8': [
      ['Balance the two sides',sequence('3 sharpeners + 2 g','=','100 g + 1 g'),'The right side weighs 101 grams. Both sides balance, so the left must also weigh 101 grams.'],
      ['Remove equal weights',sequence('3 sharpeners','=','101 g − 2 g'),'Take the two loose grams off the left. Take 2 grams off the right too. The three sharpeners weigh 99 grams together.'],
      ['Share the weight equally',sequence('33 g','33 g','33 g'),'99 ÷ 3 = 33 grams each. Check that 33 + 33 + 33 + 2 = 101. The 30-gram guess would give only 92, so the answer is no.']
    ]
  };

  // Each question starts with a clue about the method.
  const clues = [
    [['How many half-inches make one inch?', '2', '1', '4', 'Two equal halves make a whole.'], ['A foot is 12 inches. How many months at two months per inch?', '24', '12', '6', 'Count 12 groups of two months.']],
    [['How much is half of the $6 allowance?', '$3', '$6', '$1', 'Split $6 into two equal piles.'], ['Which amount does “50% of that money” refer to?', 'The $3 in the bank', 'The original $6', '$0', 'Look at how much went into the bank.']],
    [['What change takes you from 95 to 86?', 'Subtract 9', 'Add 9', 'Subtract 10', 'Find the difference and notice the numbers go down.'], ['How could you subtract 9 from 113?', 'Subtract 10, then add 1', 'Subtract 10, then subtract 1', 'Add 10, then subtract 1', 'Subtracting 10 goes one too far.']],
    [['What do 1 + 6 and 2 + 5 have in common?', 'Both make 7', 'Both make 6', 'Both make 8', 'Add each pair.'], ['Does a running total of 990 satisfy “over 1,000”?', 'No, keep adding', 'Yes, stop', 'Only if we round', 'Compare 990 directly with 1,000.']],
    [['What time is four hours after 1:45 pm?', '5:45 pm', '4:45 pm', '5:27 pm', 'Add four to the hour and keep the minutes.'], ['How many minutes from 5:45 to 6:00?', '15', '45', '27', 'A full hour has 60 minutes.']],
    [['Who is older, Maria or Kenyada?', 'Kenyada', 'Maria', 'They are the same age', 'Maria is younger than Kenyada.'], ['Where does Colleen go in age order?', 'Between Patsy and Maria', 'Before Patsy', 'After Maria', 'Use both clues about Colleen.']],
    [['About how many of 30 spins land on each of three equal sections?', '10', '30', '3', 'Share 30 equally among the colors.'], ['What happens to ten +1 moves and ten −1 moves together?', 'They cancel', 'You move ahead 20', 'You move back 10', 'Pair one forward move with one backward move.']],
    [['How much is on the right side of the scale?', '101 g', '100 g', '102 g', 'Count the big weight and one small block.'], ['If you remove 2 g from the left, how do you keep it balanced?', 'Remove 2 g from the right', 'Add 2 g to the right', 'Leave the right alone', 'Make the same change to both sides.']]
  ];

  function mountHelp(lab, id, target) {
    const help = document.createElement('details');
    help.className = 'week2-help';
    help.hidden = true;
    help.innerHTML = '<summary>Hint and walkthrough</summary><details><summary>Guide me with questions</summary><div class="week2-clues"></div></details>';
    const questionNumber = Number(id.split('-')[1]);
    const goal = help.querySelector('.week2-clues');
    function showClue(step) {
      const clue = clues[questionNumber - 1][step];
      goal.replaceChildren();
      const prompt = document.createElement('p');
      prompt.textContent = clue ? clue[0] : 'You found the clues. Try the original question again.';
      prompt.tabIndex = -1;
      goal.append(prompt);
      if (!clue) {
        const retry = document.createElement('button');
        retry.textContent = 'Restart clues';
        retry.onclick = () => showClue(0);
        goal.append(retry);
      } else {
        const [, correct, first, second, hint] = clue;
        const status = document.createElement('p');
        status.setAttribute('role', 'status');
        const options = questionNumber % 2 === step ? [correct, first, second] : [first, correct, second];
        for (const option of options) {
          const button = document.createElement('button');
          button.textContent = option;
          button.onclick = () => {
            if (option === correct) showClue(step + 1);
            else status.textContent = hint;
          };
          goal.append(button);
        }
        goal.append(status);
      }
      if (goal.parentElement.open) prompt.focus();
    }
    showClue(0);
    if (id === 'w2-2') {
      const experiment = document.createElement('details');
      experiment.innerHTML = '<summary>Let me try it</summary>';
      experiment.addEventListener('toggle', () => {
        if (!experiment.open || experiment.querySelector('iframe')) return;
        const frame = document.createElement('iframe');
        frame.title = 'Piggy bank coin experiment';
        frame.src = '/week2-bank.html?mode=play';
        experiment.append(frame);
      });
      help.append(experiment);
    }
    target.replaceWith(help);
    help.append(lab);
  }

  function draw(lab, step) {
    const frames = lessons[lab.dataset.lesson];
    const [title,model,reason] = frames[step];
    lab.dataset.step = step;
    lab.querySelector('.lab-frame').innerHTML = '<small>STEP '+(step+1)+' OF '+frames.length+'</small><h3>'+title+'</h3><div class="lab-model">'+model+'</div><p>'+reason+'</p>';
    lab.querySelector('[data-move="back"]').disabled = step === 0;
    lab.querySelector('[data-move="next"]').textContent = step === frames.length-1 ? 'Start over' : 'Next step →';
  }

  const previous = render;
  render = function () {
    previous();
    const id = screen === 'test' ? test?.questions[index]?.id :
      screen === 'results' ? reviewAttempt?.results[index]?.id : null;
    if (!lessons[id]) return;
    const target = root.querySelector(screen === 'test' ? '.coach details' : '.review-panel .explanation');
    if (!target) return;
    const lab = document.createElement('details');
    lab.className = 'math-lab';
    lab.dataset.lesson = id;
    lab.open = screen === 'results';
    lab.innerHTML = '<summary>Show me step by step</summary><div class="lab-frame" aria-live="polite"></div><div class="lab-tools"><button data-move="back">Prior step</button><button data-move="replay">Replay</button><button data-move="next"></button></div>';
    if (screen === 'test') mountHelp(lab, id, target);
    else target.replaceWith(lab);
    if (id === 'w2-2') return pennyLesson(lab);
    draw(lab,0);
  };
  root.addEventListener('click', event => {
    const control = event.target.closest('[data-move]');
    if (!control) return;
    const lab = control.closest('.math-lab');
    const move = control.dataset.move;
    const delta = move === 'next' ? 1 : move === 'back' ? -1 : 0;
    draw(lab,(Number(lab.dataset.step)+delta)%lessons[lab.dataset.lesson].length);
  });
  render();
})();
