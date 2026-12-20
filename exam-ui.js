// Unified exam-taking UI: every test gets the same header, prompt, answer cards, and spacing.
(function () {
  let reading = false;
  root.addEventListener('click', event => {
    const button = event.target.closest('[data-focus-view], [data-enlarge]');
    if (!button) return;
    const layout = button.closest('.test-layout');
    if (button.hasAttribute('data-focus-view')) {
      reading = layout.classList.toggle('reading');
      button.setAttribute('aria-pressed', String(reading));
      button.textContent = reading ? 'Exit focus' : 'Focus';
      return;
    }
    const dialog = document.createElement('dialog');
    dialog.className = 'worksheet-view';
    dialog.setAttribute('aria-label', 'Enlarged worksheet');
    dialog.innerHTML = '<header><strong>Question ' + (index+1) + '</strong><button type="button">Done</button></header><div></div>';
    dialog.querySelector('div').append(layout.querySelector('.pdf-question').cloneNode());
    dialog.querySelector('button').onclick = () => dialog.close();
    dialog.onclose = () => dialog.remove();
    document.body.append(dialog);
    dialog.showModal();
  });

  const baseExamTestPage = testPage;

  function tickElement() {
    const tick = document.createElement('span');
    tick.className = 'choice-tick';
    tick.setAttribute('aria-hidden', 'true');
    tick.textContent = '✓';
    return tick;
  }

  function badgeElement(text) {
    const badge = document.createElement('span');
    badge.className = 'choice-badge';
    badge.textContent = text || '';
    return badge;
  }

  // Full-text multiple choice (sample tests) -> same card design as typed choices.
  function transformButtonOptions(container) {
    container.classList.add('choice-list', 'choice-rows');
    container.querySelectorAll('.option').forEach((button, i) => {
      const letterEl = button.querySelector('.option-letter');
      const letter = letterEl ? letterEl.textContent.trim() : String.fromCharCode(65 + i);
      const textEl = Array.from(button.children).find(el => !el.classList.contains('option-letter') && !el.classList.contains('radio'));
      const text = textEl ? textEl.textContent : '';
      button.textContent = '';
      button.classList.add('choice-row');
      button.append(badgeElement(letter));
      const label = document.createElement('span');
      label.className = 'choice-text';
      label.textContent = text;
      button.append(label, tickElement());
    });
  }

  // PDF image tests: option letters become big letter tiles; long options become rows.
  function transformPdfChoices(fieldset) {
    const inputs = Array.from(fieldset.querySelectorAll('input[data-pdf-answer]'));
    if (!inputs.length) return;
    const entries = inputs.map(input => {
      const label = input.closest('label');
      return { input, raw: label ? label.textContent.trim() : (input.value || '') };
    });
    const allShort = entries.every(entry => /^[A-J]$/.test(entry.raw));
    fieldset.className = 'choice-list ' + (allShort ? 'choice-tiles' : 'choice-rows');
    // Detach inputs from old labels, then rebuild the fieldset content.
    inputs.forEach(input => input.remove());
    fieldset.textContent = '';
    entries.forEach(({ input, raw }, i) => {
      input.classList.add('choice-native');
      if (allShort) {
        input.setAttribute('aria-label', `Option ${raw}`);
        const tile = document.createElement('label');
        tile.className = 'choice-tile' + (input.checked ? ' is-checked' : '');
        tile.append(input, badgeElement(raw), tickElement());
        fieldset.appendChild(tile);
        return;
      }
      input.setAttribute('aria-label', `Option ${String.fromCharCode(65 + i)}`);
      const row = document.createElement('label');
      row.className = 'choice-row' + (input.checked ? ' is-checked' : '');
      const label = document.createElement('span');
      label.className = 'choice-text';
      label.textContent = raw;
      row.append(input, badgeElement(String.fromCharCode(65 + i)), label, tickElement());
      fieldset.appendChild(row);
    });
  }

  // Typed answers: one consistent field design for inputs and textareas.
  function transformAnswerField(label) {
    const control = label.querySelector('input, textarea');
    if (!control) return;
    let captionText = '';
    let hintText = '';
    Array.from(label.childNodes).forEach(node => {
      if (node.nodeType === Node.TEXT_NODE) captionText += ' ' + node.textContent;
      else if (node.nodeType === Node.ELEMENT_NODE && node.tagName === 'SMALL') hintText += ' ' + node.textContent;
    });
    captionText = captionText.replace(/\s+/g, ' ').trim() || 'Your answer';
    hintText = hintText.replace(/\s+/g, ' ').trim();
    control.classList.add('answer-control');
    label.textContent = '';
    label.classList.add('exam-field');
    const caption = document.createElement('span');
    caption.className = 'answer-label';
    caption.textContent = captionText;
    label.appendChild(caption);
    if (hintText) {
      const hint = document.createElement('span');
      hint.className = 'answer-hint';
      hint.textContent = hintText;
      label.appendChild(hint);
    }
    label.appendChild(control);
  }

  // "Direction: ahead / behind" radios -> same choice tile design as answer letters.
  function transformDirection(fieldset) {
    const radios = Array.from(fieldset.querySelectorAll('input[data-part]'));
    if (!radios.length) return;
    const wrap = document.createElement('div');
    wrap.className = 'answer-field direction-field';
    const caption = document.createElement('span');
    caption.className = 'answer-label';
    const legend = fieldset.querySelector('legend');
    caption.textContent = legend ? legend.textContent.trim() || 'Direction' : 'Direction';
    const choices = document.createElement('div');
    choices.className = 'choice-list choice-words';
    radios.forEach(input => {
      const oldLabel = input.closest('label');
      const text = oldLabel ? oldLabel.textContent.trim() : input.value;
      input.classList.add('choice-native');
      if (!input.getAttribute('aria-label')) input.setAttribute('aria-label', text);
      const tile = document.createElement('label');
      tile.className = 'choice-tile choice-word' + (input.checked ? ' is-checked' : '');
      const label = document.createElement('span');
      label.className = 'choice-text';
      label.textContent = text;
      tile.append(input, label, tickElement());
      choices.appendChild(tile);
    });
    wrap.append(caption, choices);
    fieldset.replaceWith(wrap);
  }

  function transformExamHTML(rawHTML) {
    const tpl = document.createElement('template');
    tpl.innerHTML = rawHTML;
    const doc = tpl.content;
    const panel = doc.querySelector('.question-panel');
    if (!panel) return rawHTML;

    const layout = doc.querySelector('.test-layout');
    if (layout) {
      layout.classList.toggle('reading', reading);
      const image = panel.querySelector('.pdf-question');
      panel.querySelector('.question-top')?.insertAdjacentHTML('beforeend', `
        <div class="study-tools">
          ${image ? '<button type="button" data-enlarge>Enlarge</button>' : ''}
          <button type="button" data-focus-view aria-pressed="${reading}">${reading ? 'Exit focus' : 'Focus'}</button>
        </div>`);
      const grid = layout.querySelector('.number-grid');
      grid?.querySelector('.current')?.setAttribute('aria-current','step');
      grid?.insertAdjacentHTML('afterend','<div class="map-key"><span>Current</span><span>Answered</span></div>');
    }

    // Same header wording on every test.
    const pill = panel.querySelector('.question-top .pill');
    if (pill) pill.textContent = `Question ${index + 1} of ${test.questions.length}`;

    // Same top bar: title only (no extra subject suffix on some tests).
    const top = doc.querySelector('.test-top');
    if (top) {
      const titleSpan = Array.from(top.querySelectorAll('span')).find(span => !span.classList.contains('saved') && !span.classList.contains('practice-timer'));
      if (titleSpan) titleSpan.textContent = test.title;
    }

    // Remove old one-off prompt lines; a single prompt is added below.
    Array.from(panel.children).forEach(child => {
      if (child.tagName === 'P' && child.classList.contains('muted')) child.remove();
    });

    const buttonOptions = panel.querySelector('.options');
    const pdfChoices = panel.querySelector('fieldset.pdf-choices');
    const answerFields = panel.querySelector('.answer-fields');
    let prompt = 'Answer the question below.';

    if (buttonOptions) {
      transformButtonOptions(buttonOptions);
      prompt = 'Select one answer.';
    }
    if (pdfChoices) {
      const multi = !!pdfChoices.querySelector('input[type="checkbox"]');
      transformPdfChoices(pdfChoices);
      prompt = multi ? 'Select all answers that apply.' : 'Select one answer.';
    }
    if (answerFields) {
      answerFields.querySelectorAll('label.answer-field').forEach(transformAnswerField);
      answerFields.querySelectorAll('fieldset.direction').forEach(transformDirection);
      const hasTextarea = !!answerFields.querySelector('textarea[data-pdf-text]');
      const fieldCount = answerFields.querySelectorAll('.exam-field').length;
      const hasDirection = !!answerFields.querySelector('.direction-field');
      if (hasTextarea) prompt = 'Write your answer below.';
      else if (fieldCount > 1) prompt = 'Complete each answer box below.';
      else if (hasDirection) prompt = 'Enter the number, then choose a direction.';
      else if (fieldCount === 1) prompt = 'Type your answer below.';
    }

    const promptEl = document.createElement('p');
    promptEl.className = 'question-prompt';
    promptEl.textContent = prompt;
    const anchor = buttonOptions || answerFields || pdfChoices;
    if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(promptEl, anchor);

    return tpl.innerHTML;
  }

  // Keep selected cards in sync with their hidden inputs on every change.
  function syncChoiceStates() {
    root.querySelectorAll('.choice-native').forEach(input => {
      const card = input.closest('.choice-tile, .choice-row');
      if (card) card.classList.toggle('is-checked', input.checked);
    });
  }

  root.addEventListener('input', e => {
    if (e.target.matches && e.target.matches('.choice-native')) syncChoiceStates();
  }, true);
  root.addEventListener('change', e => {
    if (e.target.matches && e.target.matches('.choice-native')) syncChoiceStates();
  }, true);

  testPage = function () {
    const html = baseExamTestPage();
    try {
      if (!test || !test.questions) return html;
      return transformExamHTML(html);
    } catch (error) {
      console.error('Exam UI transform failed', error);
      return html;
    }
  };
})();
