(function () {
	'use strict';

	var WORD_LENGTH = 5;
	var audioCtx = null;

	function pickRandom(arr) {
		return arr[Math.floor(Math.random() * arr.length)];
	}

	function parsePassages(root) {
		try {
			var raw = root.getAttribute('data-passages') || '[]';
			var list = JSON.parse(raw);
			return Array.isArray(list) && list.length ? list : ['Type this sentence to begin your test.'];
		} catch (e) {
			return ['Type this sentence to begin your test.'];
		}
	}

	function calcWpm(correctChars, elapsedMs) {
		if (!elapsedMs || elapsedMs <= 0) {
			return 0;
		}
		var minutes = elapsedMs / 60000;
		var words = correctChars / WORD_LENGTH;
		return Math.round(words / minutes);
	}

	function calcAccuracy(total, errors) {
		if (total <= 0) {
			return 100;
		}
		return Math.max(0, Math.round(((total - errors) / total) * 100));
	}

	function renderPassage(container, text, typed) {
		var html = '';
		for (var i = 0; i < text.length; i++) {
			var ch = text[i];
			var cls = 'typing-master__char';
			var isCurrent = i === typed.length;
			
			if (i < typed.length) {
				cls += typed[i] === ch ? ' typing-master__char--correct' : ' typing-master__char--incorrect';
			} else if (isCurrent) {
				cls += ' typing-master__char--current';
			}
			
			if (isCurrent) {
				// Prepend caret inside the current character wrapper
				html += '<span class="' + cls + '"><span class="typing-master__caret"></span>' + escapeHtml(ch) + '</span>';
			} else {
				html += '<span class="' + cls + '">' + escapeHtml(ch) + '</span>';
			}
		}
		
		// If we've completed typing the entire text, the caret should be at the very end
		if (typed.length >= text.length) {
			html += '<span class="typing-master__caret typing-master__caret--end"></span>';
		}
		
		container.innerHTML = html;
	}

	function escapeHtml(str) {
		return str
			.replace(/&/g, '&amp;')
			.replace(/</g, '&lt;')
			.replace(/>/g, '&gt;')
			.replace(/"/g, '&quot;');
	}

	// Real-time synthesiser for mechanical keyboard clicks
	function playClickSound(key, isSoundOn) {
		if (!isSoundOn) {
			return;
		}
		try {
			var AudioContextClass = window.AudioContext || window.webkitAudioContext;
			if (!AudioContextClass) {
				return;
			}
			if (!audioCtx) {
				audioCtx = new AudioContextClass();
			}
			if (audioCtx.state === 'suspended') {
				audioCtx.resume();
			}
			
			var osc = audioCtx.createOscillator();
			var gain = audioCtx.createGain();
			
			osc.connect(gain);
			gain.connect(audioCtx.destination);
			
			if (key === ' ' || key === 'Spacebar') {
				// Spacebar: lower pitch, rounder clack
				osc.type = 'triangle';
				osc.frequency.setValueAtTime(110, audioCtx.currentTime);
				osc.frequency.exponentialRampToValueAtTime(50, audioCtx.currentTime + 0.08);
				gain.gain.setValueAtTime(0.2, audioCtx.currentTime);
				gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.08);
				osc.start();
				osc.stop(audioCtx.currentTime + 0.08);
			} else if (key === 'Backspace') {
				// Backspace: duller, slightly hollow sound
				osc.type = 'sine';
				osc.frequency.setValueAtTime(260, audioCtx.currentTime);
				osc.frequency.exponentialRampToValueAtTime(110, audioCtx.currentTime + 0.06);
				gain.gain.setValueAtTime(0.15, audioCtx.currentTime);
				gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.06);
				osc.start();
				osc.stop(audioCtx.currentTime + 0.06);
			} else {
				// Normal keys: high pitch crisp snap
				osc.type = 'sine';
				osc.frequency.setValueAtTime(800, audioCtx.currentTime);
				osc.frequency.exponentialRampToValueAtTime(400, audioCtx.currentTime + 0.035);
				gain.gain.setValueAtTime(0.07, audioCtx.currentTime);
				gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.035);
				osc.start();
				osc.stop(audioCtx.currentTime + 0.035);
			}
		} catch (e) {
			// Silent fail if audio context is blocked
		}
	}

	function TypingTest(root) {
		this.root = root;
		this.duration = parseInt(root.getAttribute('data-duration'), 10) || 60;
		this.passages = parsePassages(root);
		this.passageEl = root.querySelector('[data-passage]');
		this.input = root.querySelector('.typing-master__input');
		this.results = root.querySelector('[data-results]');
		this.restartBtn = root.querySelector('[data-restart]');
		this.progressBar = root.querySelector('[data-progress-bar]');
		this.focusOverlay = root.querySelector('[data-focus-overlay]');
		
		this.stats = {
			timer: root.querySelector('[data-stat="timer"]'),
			wpm: root.querySelector('[data-stat="wpm"]'),
			accuracy: root.querySelector('[data-stat="accuracy"]'),
			errors: root.querySelector('[data-stat="errors"]'),
		};
		
		this.resultEls = {
			wpm: root.querySelector('[data-result="wpm"]'),
			accuracy: root.querySelector('[data-result="accuracy"]'),
			chars: root.querySelector('[data-result="chars"]'),
			errors: root.querySelector('[data-result="errors"]'),
			badge: root.querySelector('[data-result-badge]'),
		};

		// Theme management
		this.themeBtns = root.querySelectorAll('.typing-master__theme-btn');
		this.currentTheme = localStorage.getItem('typing-master-theme') || 'carbon';
		
		// Sound management
		this.soundToggle = root.querySelector('.typing-master__sound-toggle');
		this.isSoundOn = localStorage.getItem('typing-master-sound') !== 'off';

		this.reset();
		this.bind();
	}

	TypingTest.prototype.reset = function () {
		this.text = pickRandom(this.passages);
		this.typed = '';
		this.errors = 0;
		this.started = false;
		this.finished = false;
		this.startTime = null;
		this.timeLeft = this.duration;
		this.timerId = null;

		this.input.value = '';
		this.input.disabled = false;
		this.results.hidden = true;
		if (this.restartBtn) {
			this.restartBtn.hidden = true;
		}
		this.root.classList.remove('typing-master--finished');
		
		// Clear progress bar
		if (this.progressBar) {
			this.progressBar.style.width = '0%';
		}

		// Apply theme preferences
		this.applyTheme(this.currentTheme);
		this.updateSoundBtn();

		if (this.stats.timer) {
			this.stats.timer.textContent = this.duration + 's';
		}
		if (this.stats.wpm) {
			this.stats.wpm.textContent = '0';
		}
		if (this.stats.accuracy) {
			this.stats.accuracy.textContent = '100%';
		}
		if (this.stats.errors) {
			this.stats.errors.textContent = '0';
		}

		renderPassage(this.passageEl, this.text, this.typed);
		
		// Set default initial blurred state
		this.root.classList.add('typing-master--blurred');
	};

	TypingTest.prototype.bind = function () {
		var self = this;

		// Input detection
		this.input.addEventListener('input', function () {
			self.onInput();
		});

		// Keyboard sounds on keydown
		this.input.addEventListener('keydown', function (e) {
			if (!self.finished) {
				// Don't play click on functional keys except space/backspace
				if (e.key.length === 1 || e.key === 'Backspace') {
					playClickSound(e.key, self.isSoundOn);
				}
			}
		});

		// Focus handling to toggle blurred wrapper overlay
		this.input.addEventListener('focus', function () {
			self.root.classList.remove('typing-master--blurred');
		});

		this.input.addEventListener('blur', function () {
			if (!self.finished) {
				self.root.classList.add('typing-master--blurred');
			}
		});

		// Click inside typing wrapper area focuses textarea
		var areaWrapper = this.root.querySelector('.typing-master__area-wrapper');
		if (areaWrapper) {
			areaWrapper.addEventListener('click', function (e) {
				e.stopPropagation();
				self.input.focus();
			});
		}

		// Clicking directly on focus overlay focuses textarea
		if (this.focusOverlay) {
			this.focusOverlay.addEventListener('click', function (e) {
				e.stopPropagation();
				self.input.focus();
			});
		}

		// Document keydown event to capture keyboard focus trigger
		var documentKeydownHandler = function (e) {
			var isFocused = document.activeElement === self.input;
			var isFormElement = ['INPUT', 'TEXTAREA', 'SELECT', 'BUTTON'].indexOf(document.activeElement.tagName) > -1;
			if (!isFocused && !isFormElement && !self.finished) {
				// Allow typing characters (standard key length 1) to refocus input automatically
				if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
					self.input.focus();
				}
			}
		};
		document.addEventListener('keydown', documentKeydownHandler);

		// Theme selector button binds
		for (var i = 0; i < this.themeBtns.length; i++) {
			(function (btn) {
				btn.addEventListener('click', function (e) {
					e.stopPropagation();
					var theme = btn.getAttribute('data-theme');
					self.applyTheme(theme);
				});
			})(this.themeBtns[i]);
		}

		// Sound toggle button click bind
		if (this.soundToggle) {
			this.soundToggle.addEventListener('click', function (e) {
				e.stopPropagation();
				self.isSoundOn = !self.isSoundOn;
				localStorage.setItem('typing-master-sound', self.isSoundOn ? 'on' : 'off');
				self.updateSoundBtn();
				playClickSound('a', self.isSoundOn);
			});
		}

		// General shortcut binds for restarting test
		this.root.addEventListener('keydown', function (e) {
			// Tab + Enter logic for restart or Enter when focus is inside finished container
			if (
				self.restartBtn &&
				e.key === 'Enter' &&
				e.target === self.input &&
				self.finished
			) {
				e.preventDefault();
				self.reset();
				self.input.focus();
			}
		});

		// ESC Key shortcut to restart test anywhere inside container
		document.addEventListener('keydown', function (e) {
			if (!self.finished && self.started && e.key === 'Escape') {
				e.preventDefault();
				self.reset();
				self.input.focus();
			}
		});

		if (this.restartBtn) {
			this.restartBtn.addEventListener('click', function (e) {
				e.stopPropagation();
				self.reset();
				self.input.focus();
			});
		}
	};

	TypingTest.prototype.applyTheme = function (theme) {
		this.currentTheme = theme;
		this.root.setAttribute('data-theme', theme);
		localStorage.setItem('typing-master-theme', theme);

		// Update active styles on buttons
		for (var i = 0; i < this.themeBtns.length; i++) {
			var btnTheme = this.themeBtns[i].getAttribute('data-theme');
			if (btnTheme === theme) {
				this.themeBtns[i].classList.add('active');
			} else {
				this.themeBtns[i].classList.remove('active');
			}
		}
	};

	TypingTest.prototype.updateSoundBtn = function () {
		if (this.soundToggle) {
			var iconEl = this.soundToggle.querySelector('.typing-master__sound-icon');
			if (this.isSoundOn) {
				if (iconEl) {
					iconEl.textContent = '🔊 Sound On';
				}
				this.soundToggle.classList.add('active');
			} else {
				if (iconEl) {
					iconEl.textContent = '🔇 Sound Off';
				}
				this.soundToggle.classList.remove('active');
			}
		}
	};

	TypingTest.prototype.start = function () {
		if (this.started) {
			return;
		}
		this.started = true;
		this.startTime = Date.now();
		var self = this;

		this.timerId = window.setInterval(function () {
			self.tick();
		}, 250);
	};

	TypingTest.prototype.tick = function () {
		var elapsed = Date.now() - this.startTime;
		this.timeLeft = Math.max(0, this.duration - Math.floor(elapsed / 1000));

		if (this.stats.timer) {
			this.stats.timer.textContent = this.timeLeft + 's';
		}

		this.updateLiveStats(elapsed);

		if (this.timeLeft <= 0) {
			this.finish();
		}
	};

	TypingTest.prototype.onInput = function () {
		if (this.finished) {
			return;
		}

		if (!this.started) {
			this.start();
		}

		var value = this.input.value;

		// Prevent input character count exceeding passage length
		if (value.length > this.text.length) {
			value = value.slice(0, this.text.length);
			this.input.value = value;
		}

		this.errors = 0;
		for (var i = 0; i < value.length; i++) {
			if (value[i] !== this.text[i]) {
				this.errors++;
			}
		}

		this.typed = value;
		renderPassage(this.passageEl, this.text, this.typed);

		// Update progress bar percentage
		if (this.progressBar) {
			var percent = Math.min(100, Math.round((this.typed.length / this.text.length) * 100));
			this.progressBar.style.width = percent + '%';
		}

		if (this.stats.errors) {
			this.stats.errors.textContent = String(this.errors);
		}

		var elapsed = this.startTime ? Date.now() - this.startTime : 0;
		this.updateLiveStats(elapsed);

		if (this.typed.length >= this.text.length) {
			this.finish();
		}
	};

	TypingTest.prototype.correctChars = function () {
		var count = 0;
		for (var i = 0; i < this.typed.length; i++) {
			if (this.typed[i] === this.text[i]) {
				count++;
			}
		}
		return count;
	};

	TypingTest.prototype.updateLiveStats = function (elapsedMs) {
		var correct = this.correctChars();
		var wpm = calcWpm(correct, elapsedMs || 1);
		var accuracy = calcAccuracy(this.typed.length, this.errors);

		if (this.stats.wpm) {
			this.stats.wpm.textContent = String(wpm);
		}
		if (this.stats.accuracy) {
			this.stats.accuracy.textContent = accuracy + '%';
		}
	};

	TypingTest.prototype.finish = function () {
		if (this.finished) {
			return;
		}
		this.finished = true;

		if (this.timerId) {
			window.clearInterval(this.timerId);
			this.timerId = null;
		}

		this.input.disabled = true;
		this.root.classList.add('typing-master--finished');
		this.root.classList.remove('typing-master--blurred');

		var elapsed = this.startTime ? Date.now() - this.startTime : 0;
		var correct = this.correctChars();
		var wpm = calcWpm(correct, elapsed || 1);
		var accuracy = calcAccuracy(this.typed.length, this.errors);

		// Calculate WPM Rank Badge Awarded
		var rankName = 'Bronze 🥉';
		var badgeClass = 'bronze';
		if (wpm >= 80) {
			rankName = 'Diamond 💎';
			badgeClass = 'diamond';
		} else if (wpm >= 60) {
			rankName = 'Gold 🥇';
			badgeClass = 'gold';
		} else if (wpm >= 40) {
			rankName = 'Silver 🥈';
			badgeClass = 'silver';
		}

		if (this.resultEls.wpm) {
			this.resultEls.wpm.textContent = String(wpm);
		}
		if (this.resultEls.accuracy) {
			this.resultEls.accuracy.textContent = accuracy + '%';
		}
		if (this.resultEls.chars) {
			this.resultEls.chars.textContent = String(this.typed.length);
		}
		if (this.resultEls.errors) {
			this.resultEls.errors.textContent = String(this.errors);
		}
		
		if (this.resultEls.badge) {
			this.resultEls.badge.textContent = rankName;
			this.resultEls.badge.className = 'typing-master__badge typing-master__badge--' + badgeClass;
		}

		this.results.hidden = false;
		if (this.restartBtn) {
			this.restartBtn.hidden = false;
		}
	};

	function init() {
		var nodes = document.querySelectorAll('.typing-master');
		for (var i = 0; i < nodes.length; i++) {
			new TypingTest(nodes[i]);
		}
	}

	if (document.readyState === 'loading') {
		document.addEventListener('DOMContentLoaded', init);
	} else {
		init();
	}
})();
