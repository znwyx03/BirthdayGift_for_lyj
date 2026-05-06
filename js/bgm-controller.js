(function () {
  var STORAGE_KEY = 'birthday-bgm-state-v2';

  function clampIndex(index, length) {
    if (!length) {
      return 0;
    }

    if (index < 0) {
      return length - 1;
    }

    if (index >= length) {
      return 0;
    }

    return index;
  }

  function resolveSource(track) {
    return track.rootSrc;
  }

  function resolveFallback(track) {
    return track.rootFallbackSrc;
  }

  function createDefaultState() {
    return {
      index: 0,
      shouldPlay: false,
      volume: 0.9,
      usingFallback: false
    };
  }

  function readState() {
    try {
      var raw = sessionStorage.getItem(STORAGE_KEY);
      if (!raw) {
        return createDefaultState();
      }

      return Object.assign(createDefaultState(), JSON.parse(raw));
    } catch (error) {
      return createDefaultState();
    }
  }

  function writeState(state) {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (error) {
      // Ignore storage failures.
    }
  }

  window.BirthdayBgmController = (function () {
    var config = {
      playlist: [],
      scenes: {}
    };
    var state = readState();
    var audio;
    var elements = {};
    var statusText = '等待开启';
    var currentLoadToken = 0;

    function getTrack(index) {
      return config.playlist[clampIndex(index, config.playlist.length)];
    }

    function updateUi() {
      if (!elements.root) {
        return;
      }

      var track = getTrack(state.index);
      var title = track ? track.title + ' · ' + track.artist : '背景音乐未配置';
      var hint = statusText;

      if (track && state.usingFallback) {
        hint = '当前在用占位音乐，可替换成你的薛之谦 mp3';
      }

      elements.title.textContent = title;
      elements.hint.textContent = hint;
      elements.toggle.textContent = audio && !audio.paused ? 'Pause' : 'Play';
      elements.root.classList.toggle('is-playing', !!audio && !audio.paused);
    }

    function persist() {
      state.volume = audio.volume;
      writeState(state);
    }

    function setStatus(text) {
      statusText = text;
      updateUi();
    }

    function postReady() {
      updateUi();
      persist();
    }

    function setAudioSource(track) {
      currentLoadToken += 1;
      var loadToken = currentLoadToken;
      var preferred = resolveSource(track);
      var fallback = resolveFallback(track);

      state.usingFallback = false;

      audio.onerror = function () {
        if (loadToken !== currentLoadToken) {
          return;
        }

        if (!audio.dataset.triedFallback && fallback) {
          audio.dataset.triedFallback = '1';
          state.usingFallback = true;
          audio.src = fallback;
          audio.load();
          if (state.shouldPlay) {
            audio.play().catch(function () {
              setStatus('点一下播放器开始音乐');
            });
          } else {
            setStatus('已加载占位音乐');
          }
          postReady();
          return;
        }

        setStatus('未找到歌曲文件，请按 README 放入 mp3');
      };

      audio.dataset.triedFallback = '';
      audio.src = preferred;
      audio.load();
      postReady();
    }

    function playCurrent() {
      state.shouldPlay = true;
      setStatus('正在播放');
      persist();

      return audio.play().then(function () {
        setStatus('正在播放');
        updateUi();
      }).catch(function () {
        setStatus('点一下播放器开始音乐');
        updateUi();
      });
    }

    function pauseCurrent() {
      state.shouldPlay = false;
      audio.pause();
      setStatus('已暂停');
      persist();
    }

    function switchTrack(index, autoplay) {
      state.index = clampIndex(index, config.playlist.length);
      setAudioSource(getTrack(state.index));
      persist();

      if (autoplay) {
        return playCurrent();
      }

      updateUi();
      return Promise.resolve();
    }

    function setScene(sceneName) {
      if (!sceneName || !Object.prototype.hasOwnProperty.call(config.scenes, sceneName)) {
        return;
      }

      var targetIndex = config.scenes[sceneName];
      if (targetIndex === state.index) {
        return;
      }

      switchTrack(targetIndex, state.shouldPlay);
    }

    function bindUi() {
      elements.toggle.addEventListener('click', function () {
        if (audio.paused) {
          playCurrent();
        } else {
          pauseCurrent();
        }
      });

      elements.prev.addEventListener('click', function () {
        switchTrack(state.index - 1, state.shouldPlay || audio.paused === false);
      });

      elements.next.addEventListener('click', function () {
        switchTrack(state.index + 1, state.shouldPlay || audio.paused === false);
      });

      audio.addEventListener('ended', function () {
        switchTrack(state.index + 1, true);
      });

      audio.addEventListener('play', function () {
        setStatus('正在播放');
        updateUi();
      });

      audio.addEventListener('pause', function () {
        if (!state.shouldPlay) {
          setStatus('已暂停');
        }
        updateUi();
      });

      audio.addEventListener('volumechange', function () {
        persist();
      });
    }

    function handleMessage(event) {
      var data = event.data;

      if (data === 'birthday:startBgm') {
        playCurrent();
        return;
      }

      if (!data || typeof data !== 'object') {
        return;
      }

      switch (data.type) {
        case 'birthday:startBgm':
          playCurrent();
          break;
        case 'birthday:pauseBgm':
          pauseCurrent();
          break;
        case 'birthday:resumeBgm':
          playCurrent();
          break;
        case 'birthday:nextTrack':
          switchTrack(state.index + 1, true);
          break;
        case 'birthday:setScene':
          setScene(data.scene);
          break;
        default:
          break;
      }
    }

    return {
      init: function (options) {
        config = Object.assign({}, config, options || {});
        state = readState();
        state.index = clampIndex(state.index, config.playlist.length);

        audio = document.getElementById(options.audioId);
        audio.volume = typeof state.volume === 'number' ? state.volume : 0.9;
        audio.preload = 'auto';

        elements.root = document.getElementById(options.playerId);
        elements.title = document.getElementById(options.titleId);
        elements.hint = document.getElementById(options.hintId);
        elements.toggle = document.getElementById(options.toggleId);
        elements.prev = document.getElementById(options.prevId);
        elements.next = document.getElementById(options.nextId);

        bindUi();
        setAudioSource(getTrack(state.index));
        updateUi();

        if (state.shouldPlay) {
          playCurrent();
        }

        window.addEventListener('message', handleMessage);
      },

      play: playCurrent,
      pause: pauseCurrent,
      setScene: setScene
    };
  }());
}());
