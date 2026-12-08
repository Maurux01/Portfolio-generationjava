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

// Ampliar video en modal al tocar/click
(function () {
    var modalEl = document.getElementById('videoModal');
    var player = document.getElementById('videoModalPlayer');
    if (!modalEl || !player || typeof bootstrap === 'undefined') return;

    var modal = new bootstrap.Modal(modalEl);
    var titleEl = document.getElementById('videoModalLabel');

    document.addEventListener('click', function (e) {
        var video = e.target.closest('.video-expandable');
        if (!video) return;

        var source = video.querySelector('source');
        var src = (source && (source.getAttribute('src') || source.src)) || video.currentSrc || video.getAttribute('src');
        if (!src) return;

        var rate = parseFloat(video.getAttribute('data-playback-rate')) || 1;
        if (titleEl) titleEl.textContent = video.getAttribute('data-video-title') || 'Video';

        player.pause();
        player.removeAttribute('src');
        player.load();

        player.setAttribute('data-playback-rate', String(rate));
        player.muted = false;
        player.loop = true;
        player.src = src;
        player.load();

        var applyRate = function () {
            player.defaultPlaybackRate = rate;
            player.playbackRate = rate;
        };
        player.addEventListener('loadedmetadata', applyRate, { once: true });
        player.addEventListener('play', applyRate);

        modal.show();
        var playPromise = player.play();
        if (playPromise && playPromise.catch) playPromise.catch(function () {});
    });

    modalEl.addEventListener('hidden.bs.modal', function () {
        player.pause();
        player.removeAttribute('src');
        player.load();
    });
})();
