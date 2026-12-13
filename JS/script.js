// Resalta el enlace del nav segun la seccion visible
(function () {
    var links = document.querySelectorAll('.nav-link');
    var sections = [];

    links.forEach(function (link) {
        var id = link.getAttribute('href');
        if (id && id.charAt(0) === '#') {
            var sec = document.querySelector(id);
            if (sec) sections.push({ link: link, section: sec });
        }
    });

    function onScroll() {
        var scrollY = window.scrollY || window.pageYOffset;
        var current = null;
        sections.forEach(function (item) {
            if (item.section.offsetTop - 120 <= scrollY) {
                current = item;
            }
        });
        links.forEach(function (l) { l.classList.remove('active'); });
        if (current) current.link.classList.add('active');
    }

    window.addEventListener('scroll', onScroll);
    onScroll();
})();

// Ajusta velocidad de videos marcados (ej. x2)
(function () {
    var videos = document.querySelectorAll('video[data-playback-rate]');
    videos.forEach(function (video) {
        var rate = parseFloat(video.getAttribute('data-playback-rate'));
        if (!rate) return;
        var applyRate = function () {
            video.defaultPlaybackRate = rate;
            video.playbackRate = rate;
        };
        video.addEventListener('loadedmetadata', applyRate);
        video.addEventListener('play', applyRate);
        if (video.readyState >= 1) applyRate();
    });
})();

// La vista previa de la tarjeta nunca se reproduce: solo el modal lo hace
// cuando se pulsa "Toca para ampliar".
(function () {
    var previews = document.querySelectorAll('.video-tap-wrap .video-expandable');
    previews.forEach(function (video) {
        video.autoplay = false;
        video.controls = false;
        video.pause();
        video.addEventListener('play', function () {
            // Si algo intenta reproducir la tarjeta, se detiene al instante.
            video.pause();
        });
    });
})();

// Ampliar video en modal al tocar/click
(function () {
    var modalEl = document.getElementById('videoModal');
    var player = document.getElementById('videoModalPlayer');
    if (!modalEl || !player || typeof bootstrap === 'undefined') return;

    var modal = new bootstrap.Modal(modalEl);
    var titleEl = document.getElementById('videoModalLabel');
    var activeSrc = '';

    function timeKey(src) {
        return 'videoTime:' + src;
    }
    function saveVideoTime() {
        if (!activeSrc) return;
        try {
            if (player.currentTime > 0) {
                localStorage.setItem(timeKey(activeSrc), String(player.currentTime));
            }
        } catch (err) {}
    }
    function getSavedVideoTime(src) {
        try {
            var value = parseFloat(localStorage.getItem(timeKey(src)));
            return isFinite(value) && value > 0 ? value : 0;
        } catch (err) {
            return 0;
        }
    }

    player.addEventListener('pause', saveVideoTime);
    player.addEventListener('timeupdate', function () {
        if (!player.paused) saveVideoTime();
    });

    document.addEventListener('click', function (e) {
        var trigger = e.target.closest('.video-tap-hint');
        if (!trigger) return;

        var wrap = trigger.closest('.video-tap-wrap');
        var video = wrap ? wrap.querySelector('.video-expandable') : null;
        if (!video) return;

        var source = video.querySelector('source');
        var src = (source && (source.getAttribute('src') || source.src)) || video.currentSrc || video.getAttribute('src');
        if (!src) return;

        var rate = parseFloat(video.getAttribute('data-playback-rate')) || 1;
        if (titleEl) titleEl.textContent = video.getAttribute('data-video-title') || 'Video';

        // El video de la card es solo una vista previa: nunca se reproduce ahi.
        video.pause();
        saveVideoTime();
        player.pause();
        player.removeAttribute('src');
        player.load();

        activeSrc = src;
        player.setAttribute('data-playback-rate', String(rate));
        player.muted = false;
        player.loop = true;
        player.src = src;
        player.load();

        var startPlayback = function () {
            // Solo se ejecuta tras pulsar el boton "Toca para ampliar".
            var playPromise = player.play();
            if (playPromise && playPromise.catch) playPromise.catch(function () {});
        };

        var applyState = function () {
            player.defaultPlaybackRate = rate;
            player.playbackRate = rate;
            var savedTime = getSavedVideoTime(src);
            if (savedTime > 0 && player.duration && savedTime < player.duration - 0.5) {
                player.currentTime = savedTime;
            }
            // Reintenta por si el navegador rechaza el play() inmediato.
            startPlayback();
        };
        player.addEventListener('loadedmetadata', applyState, { once: true });
        player.addEventListener('play', function () {
            player.defaultPlaybackRate = rate;
            player.playbackRate = rate;
        });

        modal.show();
        startPlayback();
    });

    // Detiene el video apenas empieza a cerrarse el modal.
    modalEl.addEventListener('hide.bs.modal', function () {
        player.pause();
    });

    modalEl.addEventListener('hidden.bs.modal', function () {
        saveVideoTime();
        player.pause();
        player.muted = true;
        player.removeAttribute('src');
        player.load();
        activeSrc = '';
    });
})();
