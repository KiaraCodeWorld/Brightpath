const pennyLines = [
  "Hi! I'm Penny, Robert's piggy bank. Robert has six dollars. Let's trade each dollar for two fifty-cent coins. Count with me. Two, four, six, eight, ten, twelve!",
  "Fifty percent means half. Split the coins into two equal groups. Six coins go into my bank. Six stay outside. How many dollars did I get?",
  "Count just the coins in my bank. Two coins make one dollar. Two more make two dollars. And the last two make three dollars.",
  "Now Robert takes out half of what's in the bank. Here's the trick. We're starting with just six coins this time. How many coins will stay inside?",
  "Three coins come out. Three stay in! Two of those make a dollar. The last coin adds fifty cents. So I have one dollar and fifty cents left. That's half of three dollars."
];
function pennyLesson(lab) {
  const scenes = [
    ['Meet Penny', 'Robert’s $6 allowance', '12 coins × 50¢'],
    ['Split into equal groups', 'In the bank', 'Outside'],
    ['Count the pairs', 'Inside the bank', '3 pairs = $3'],
    ['Half of which amount?', 'Split just the 6 bank coins', ''],
    ['Count what stayed', 'Left inside', 'Taken out']
  ];
  let step = 0;
  let automatic = false;
  const audio = new Audio();
  lab.classList.add('penny');
  lab.innerHTML = `<summary>Show me the steps · Listen to Penny</summary>
    <p><a href="/penny-studio/index.html" target="_blank" rel="noopener">Watch the cartoon or play two coin games ↗</a></p><div class="penny-stage">
      <div class="pig" aria-hidden="true"><i></i><i></i><div class="pig-face">
        <b></b><b></b><div class="snout"></div><div class="smile"></div></div></div>
      <div><small></small><h3></h3></div>
    </div>
    <div class="penny-board"></div>
    <p class="penny-caption" aria-live="polite"></p>
    <div class="penny-predict" hidden>How many coins stay inside?
      <div><button data-guess="2">2</button><button data-guess="3">3</button><button data-guess="6">6</button></div>
      <strong role="status"></strong>
    </div>
    <div class="penny-bar"><button data-penny="play">▶ Listen</button>
      <label><input type="checkbox"> Auto-advance</label></div>
    <div class="lab-tools"><button data-penny="back">Prior step</button><button data-penny="again">Replay</button><button data-penny="next">Next step →</button></div>`;
  const get = selector => lab.querySelector(selector);
  const play = get('[data-penny="play"]');
  const board = get('.penny-board');
  const predict = get('.penny-predict');
  function speaking(active) {
    lab.classList.toggle('speaking',active);
    play.textContent = active ? 'Ⅱ Pause' : audio.currentTime && !audio.ended ? '▶ Resume' : '▶ Listen';
  }
  function listen() {
    audio.play().catch(error => {
      if (error.name !== 'AbortError') play.textContent = 'Retry audio';
    });
  }
  function show(number, narrate) {
    audio.pause();
    step = number;
    audio.src = 'penny-'+step+'.wav';
    speaking(false);
    const [title,left,right] = scenes[step];
    get('small').textContent = 'PENNY’S MATH LAB  ·  '+(step+1)+' / 5';
    get('h3').textContent = title;
    get('.penny-caption').textContent = pennyLines[step];
    get('[data-penny="back"]').disabled = step === 0;
    get('[data-penny="next"]').textContent = step === 4 ? 'Start over' : 'Next step →';
    predict.hidden = step !== 3;
    predict.querySelector('strong').textContent = '';
    board.dataset.phase = step;
    function coins(count, offset=0) {
      return Array.from({length:count},(_,i)=>'<span style="--n:'+(offset+i)+'">50¢</span>').join('');
    }
    function group(label,content) {
      return '<div><strong>'+label+'</strong><div class="penny-coins">'+content+'</div></div>';
    }
    if (step === 1 || step === 4) {
      const count = step === 1 ? 6 : 3;
      board.innerHTML = group(left,coins(count)) + group(right,coins(count,count));
    } else {
      const pieces = step === 2 ? [0,2,4].map(i=>'<div>'+coins(2,i)+'</div>').join('') : coins(step ? 6 : 12);
      board.innerHTML = group(left,pieces)+'<strong>'+right+'</strong>';
    }
    if (narrate) listen();
  }
  audio.onplaying = () => speaking(true);
  audio.onpause = () => speaking(false);
  audio.onended = () => {
    speaking(false);
    if (automatic && step < 3 && lab.open && lab.isConnected) show(step+1,true);
  };
  lab.addEventListener('toggle',()=>{if (!lab.open) audio.pause();});
  get('input').onchange = event => {automatic = event.target.checked;};
  lab.onclick = event => {
    const {penny,guess} = event.target.dataset;
    if (guess) predict.querySelector('strong').textContent = guess === '3' ?
      'Yes! Three stay and three leave. Tap Next step to count the money.' :
      'Try making two equal rows of six coins altogether. Count one row.';
    if (penny === 'play') audio.paused ? listen() : audio.pause();
    if (penny === 'again') show(step,true);
    if (penny === 'next') show((step+1)%5, !audio.paused || automatic);
    if (penny === 'back') show(step-1,!audio.paused);
  };
  const observer = new MutationObserver(()=>{
    if (!lab.isConnected) {
      audio.pause();
      observer.disconnect();
    }
  });
  observer.observe(root,{childList:true,subtree:true});
  show(0,false);
}
