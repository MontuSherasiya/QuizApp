const QUESTIONS = {
  js: {
    label: "JavaScript", icon: "💛", count: 7,
    questions: [
      { q: "Which keyword declares a block-scoped variable in JavaScript?", opts: ["var","let","const","define"], ans: 1, exp: "'let' is block-scoped, unlike 'var' which is function-scoped." },
      { q: "What does 'typeof null' return in JavaScript?", opts: ["null","undefined","object","string"], ans: 2, exp: "This is a well-known JS quirk — typeof null returns 'object'." },
      { q: "Which method converts a JSON string into a JavaScript object?", opts: ["JSON.stringify()","JSON.parse()","JSON.convert()","JSON.objectify()"], ans: 1, exp: "JSON.parse() parses a JSON string and returns a JS object." },
      { q: "What is the output of: console.log(0.1 + 0.2 === 0.3)?", opts: ["true","false","NaN","undefined"], ans: 1, exp: "Floating point math — 0.1 + 0.2 = 0.30000000000000004 in JS." },
      { q: "Which array method creates a new array with transformed elements?", opts: ["forEach","filter","map","reduce"], ans: 2, exp: "map() returns a new array with each element transformed by a callback." },
      { q: "What is a closure in JavaScript?", opts: ["A way to close a browser tab","A function with access to its outer scope","A CSS property","A DOM event"], ans: 1, exp: "Closures allow inner functions to access variables from their outer scope." },
      { q: "Which event fires when the DOM is fully loaded (without images)?", opts: ["window.onload","DOMContentLoaded","document.ready","pageload"], ans: 1, exp: "DOMContentLoaded fires as soon as the HTML is parsed, before images load." }
    ]
  },
  html: {
    label: "HTML", icon: "🧡", count: 6,
    questions: [
      { q: "Which attribute is used to specify the destination of a link in an <a> tag?", opts: ["href","src","url","link"], ans: 0, exp: "The 'href' attribute specifies the URL of the page the link goes to." },
      { q: "What does the 'alt' attribute on an <img> tag do?", opts: ["Sets image width","Adds a tooltip","Provides alternative text for accessibility","Specifies file format"], ans: 2, exp: "'alt' text is shown when the image fails to load and is read by screen readers." },
      { q: "Which input type is used to pick a color?", opts: ["type='color'","type='picker'","type='hue'","type='palette'"], ans: 0, exp: "<input type='color'> renders a native color picker control." },
      { q: "Which attribute is used to provide an alternate text for an image?", opts: ["alt","title","src","href"], ans: 0, exp: "The 'alt' attribute provides alternative text for accessibility." },
      { q: "Which attribute is used to specify the URL of a link?", opts: ["link","src","url","href"], ans: 3, exp: "The 'href' attribute specifies the URL of the page the link goes to." },
      { q: "What attribute makes an input field required in HTML5?", opts: ["validate","mandatory","required","must-fill"], ans: 2, exp: "The 'required' attribute triggers built-in browser validation." }
    ]
  },
  jquery: {
    label: "jQuery", icon: "💙", count: 5,
    questions: [
      { q: "What is the jQuery shorthand for $(document).ready()?", opts: ["$()","$(function(){})","$(start)","$.ready()"], ans: 1, exp: "$(function(){}) is the shorthand for running code when the DOM is ready." },
      { q: "Which jQuery method hides an element with a sliding animation?", opts: ["$.hide()","$.slideUp()","$.fadeOut()","$.disappear()"], ans: 1, exp: "slideUp() hides the element by sliding it upward." },
      { q: "How do you select all elements with class 'box' in jQuery?", opts: ["$('#box')","$('.box')","$('box')","$['box']"], ans: 1, exp: "jQuery uses CSS selector syntax — .className for class selectors." },
      { q: "Which jQuery method is used to make an AJAX GET request?", opts: ["$.get()","$.ajax.get()","$.fetch()","$.request()"], ans: 0, exp: "$.get() is a shorthand for a simple AJAX GET request." },
      { q: "What does .css('color','red') do in jQuery?", opts: ["Reads the color","Creates a CSS file","Sets the color style to red","Removes color styling"], ans: 2, exp: ".css(property, value) sets the given CSS property on matched elements." }
    ]
  }
};

const TITLES = {
  excellent: { title: "Outstanding!", sub: "You really know your stuff." },
  great:     { title: "Great work!", sub: "Almost perfect — keep it up." },
  good:      { title: "Good job!", sub: "Solid performance. Keep practicing." },
  try:       { title: "Keep going!", sub: "Review the answers and try again." }
};

let state = {
  category: null,
  questions: [],
  current: 0,
  answers: {},
  timers: {},
  timerInterval: null,
  timeLeft: 15,
  liveScore: 0,
  startTime: null,
  questionStartTimes: {}
};

function getStorage() {
  try { return JSON.parse(localStorage.getItem('qm_bests') || '{}'); }
  catch(e) { return {}; }
}
function saveStorage(d) {
  try { localStorage.setItem('qm_bests', JSON.stringify(d)); } catch(e) {}
}

function showScreen(id) {
  $('.screen').removeClass('active');
  $('#' + id).addClass('active');
}

function buildHome() {
  const bests = getStorage();
  $('#cat-grid').empty();
  Object.keys(QUESTIONS).forEach(key => {
    const cat = QUESTIONS[key];
    const best = bests[key] !== undefined ? 'Best: ' + bests[key] + '%' : 'Not played yet';
    $('#cat-grid').append(
      '<div class="cat-card" data-cat="' + key + '">' +
        '<div class="icon">' + cat.icon + '</div>' +
        '<h3>' + cat.label + '</h3>' +
        '<span>' + cat.count + ' questions &middot; ' + best + '</span>' +
      '</div>'
    );
  });
  if (state.category && getStorage()[state.category] !== undefined) {
    $('#best-badge').html('Your best for <span style="color:var(--accent)">' + QUESTIONS[state.category].label + '</span>: <span>' + getStorage()[state.category] + '%</span>');
  } else {
    $('#best-badge').html('');
  }
}

$(document).on('click', '.cat-card', function() {
  $('.cat-card').removeClass('selected');
  $(this).addClass('selected');
  state.category = $(this).data('cat');
  $('#start-btn').prop('disabled', false).text('Start ' + QUESTIONS[state.category].label + ' Quiz \u2192');
  const bests = getStorage();
  const best = bests[state.category];
  if (best !== undefined) {
    $('#best-badge').html('Your best: <span style="color:var(--accent3)">' + best + '%</span>');
  } else {
    $('#best-badge').html('');
  }
});

$('#start-btn').on('click', function() {
  if (!state.category) return;
  startQuiz(state.category);
});

function startQuiz(cat) {
  state.questions = [...QUESTIONS[cat].questions].sort(() => Math.random() - 0.5);
  state.current = 0;
  state.answers = {};
  state.timers = {};
  state.liveScore = 0;
  state.startTime = Date.now();
  state.questionStartTimes = {};
  showScreen('screen-quiz');
  renderQuestion();
}

function renderQuestion() {
  const q = state.questions[state.current];
  const total = state.questions.length;
  const idx = state.current;

  clearInterval(state.timerInterval);
  state.timeLeft = state.timers[idx] !== undefined ? state.timers[idx] : 15;
  state.questionStartTimes[idx] = state.questionStartTimes[idx] || Date.now();

  // Progress tracking
  $('#prog-text').text('Question ' + (idx + 1) + ' of ' + total);
  $('#score-live').text('Score: ' + state.liveScore);
  $('#prog-fill').css('width', (idx / total * 100) + '%');
  $('#q-meta').text(QUESTIONS[state.category].label + ' \u00b7 Question ' + (idx + 1));
  $('#q-text').text(q.q);

  $('#feedback-box').hide().removeClass('correct wrong').text('');

  const $opts = $('#options-list').empty();
  const letters = ['A','B','C','D'];
  const answered = state.answers[idx] !== undefined;

  q.opts.forEach(function(opt, i) {
    var $btn = $(
      '<button class="option-btn" data-idx="' + i + '">' +
        '<span class="opt-letter">' + letters[i] + '</span>' +
        '<span>' + opt + '</span>' +
      '</button>'
    );
    if (answered) {
      $btn.prop('disabled', true);
      if (i === q.ans) $btn.addClass('correct');
      if (state.answers[idx] === i && i !== q.ans) $btn.addClass('wrong');
    }
    $opts.append($btn);
  });

  if (answered) {
    showFeedback(idx);
    updateTimerDisplay(true);
  } else {
    startTimer(idx);
  }

  $('#prev-btn').prop('disabled', idx === 0);
  const isLast = idx === total - 1;
  if (answered) {
    $('#next-btn').prop('disabled', false).text(isLast ? 'See Results \u2192' : 'Next \u2192').addClass('primary');
  } else {
    $('#next-btn').prop('disabled', true).text(isLast ? 'Submit' : 'Next \u2192').removeClass('primary');
  }
}

function startTimer(idx) {
  updateTimerDisplay(false);
  state.timerInterval = setInterval(function() {
    state.timeLeft--;
    state.timers[idx] = state.timeLeft;
    updateTimerDisplay(false);
    if (state.timeLeft <= 0) {
      clearInterval(state.timerInterval);
      autoAnswer(idx);
    }
  }, 1000);
}

function updateTimerDisplay(stopped) {
  var t = state.timeLeft;
  $('#timer-val').text(t);
  var $badge = $('#timer-badge');
  $badge.removeClass('warn danger');
  if (!stopped) {
    if (t <= 5) $badge.addClass('danger');
    else if (t <= 8) $badge.addClass('warn');
  }
}

function autoAnswer(idx) {
  var q = state.questions[idx];
  state.answers[idx] = -1;
  $('.option-btn').prop('disabled', true);
  $('.option-btn').eq(q.ans).addClass('correct');
  showFeedback(idx);
  finishAnswer(idx);
}

$(document).on('click', '.option-btn', function() {
  var idx = state.current;
  if (state.answers[idx] !== undefined) return;
  clearInterval(state.timerInterval);
  var chosen = parseInt($(this).data('idx'));
  state.answers[idx] = chosen;
  var q = state.questions[idx];
  if (!state.questionStartTimes[idx]) state.questionStartTimes[idx] = Date.now();
  state.timers[idx] = state.timeLeft;
  $('.option-btn').prop('disabled', true);
  $('.option-btn').eq(q.ans).addClass('correct');
  if (chosen !== q.ans && chosen !== -1) $(this).addClass('wrong');
  if (chosen === q.ans) { state.liveScore++; }
  showFeedback(idx);
  finishAnswer(idx);
});

function showFeedback(idx) {
  var q = state.questions[idx];
  var ans = state.answers[idx];
  var $fb = $('#feedback-box');
  if (ans === q.ans) {
    $fb.removeClass('wrong').addClass('correct').text('\u2713 Correct! ' + q.exp).fadeIn(300);
  } else if (ans === -1) {
    $fb.removeClass('correct').addClass('wrong').text('\u23f1 Time\'s up! The correct answer was: ' + q.opts[q.ans]).fadeIn(300);
  } else {
    $fb.removeClass('correct').addClass('wrong').text('\u2717 Not quite. ' + q.exp).fadeIn(300);
  }
}

function finishAnswer(idx) {
  var total = state.questions.length;
  var isLast = idx === total - 1;
  $('#score-live').text('Score: ' + state.liveScore);
  $('#prog-fill').css('width', ((idx + 1) / total * 100) + '%');
  $('#next-btn').prop('disabled', false).text(isLast ? 'See Results \u2192' : 'Next \u2192').addClass('primary');
  $('#prev-btn').prop('disabled', idx === 0);
}

$('#next-btn').on('click', function() {
  var total = state.questions.length;
  if (state.current === total - 1) {
    showResults();
  } else {
    state.current++;
    renderQuestion();
  }
});

$('#prev-btn').on('click', function() {
  if (state.current > 0) {
    clearInterval(state.timerInterval);
    state.current--;
    renderQuestion();
  }
});

function showResults() {
  clearInterval(state.timerInterval);
  var qs = state.questions;
  var total = qs.length;
  var correct = 0;
  var totalTime = 0;
  qs.forEach(function(q, i) {
    if (state.answers[i] === q.ans) correct++;
    if (state.questionStartTimes[i]) {
      totalTime += (15 - (state.timers[i] || 0));
    }
  });
  var wrong = total - correct;
  var pct = Math.round((correct / total) * 100);
  var avgTime = Math.round(totalTime / total);

  var bests = getStorage();
  var prevBest = bests[state.category];
  if (prevBest === undefined || pct > prevBest) bests[state.category] = pct;
  saveStorage(bests);

  showScreen('screen-results');

  $('#res-pct').text(pct + '%');
  $('#res-correct').text(correct);
  $('#res-wrong').text(wrong);
  $('#res-time').text(avgTime + 's');

  var level = pct >= 90 ? 'excellent' : pct >= 70 ? 'great' : pct >= 50 ? 'good' : 'try';
  $('#res-title').text(TITLES[level].title);
  $('#res-sub').text(TITLES[level].sub);
 
  var offset = 364.4 - (364.4 * pct / 100);
  setTimeout(function() {
    $('#ring-circle').css({ transition: 'stroke-dashoffset 1s ease', strokeDashoffset: offset });
  }, 100);

  if (prevBest !== undefined && pct > prevBest) {
    $('#res-best').html('New personal best! <span>+' + (pct - prevBest) + '%</span> improvement 🎉');
  } else if (prevBest !== undefined) {
    $('#res-best').html('Personal best: <span>' + prevBest + '%</span>');
  } else {
    $('#res-best').html('');
  }

  var $review = $('#review-list').empty();
  qs.forEach(function(q, i) {
    var isCorrect = state.answers[i] === q.ans;
    var icon = isCorrect ? '\u2713' : '\u2717';
    $review.append(
      '<div class="review-item ' + (isCorrect ? 'correct' : 'wrong') + '">' +
        '<div class="ri-icon">' + icon + '</div>' +
        '<div>' +
          '<div class="ri-q">' + q.q + '</div>' +
          '<div class="ri-ans">Correct: <span>' + q.opts[q.ans] + '</span></div>' +
        '</div>' +
      '</div>'
    );
  });
}

$('#res-home-btn').on('click', function() {
  buildHome();
  showScreen('screen-home');
});

$('#res-retry-btn').on('click', function() {
  startQuiz(state.category);
});

buildHome();