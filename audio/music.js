
(() => {
    if (window.siteMusic) return;

    const music = new Audio("audio/sza.mp3");
    window.siteMusic = music;

    music.loop = true;
    music.volume = 0.45;
    music.preload = "auto";

    const key = "websiteMusicTime";
    const activeVideos = new Set();

    let savedTime = 0;

    try {
        savedTime = Number(sessionStorage.getItem(key)) || 0;
    } catch (error) {}

    if (window.name.startsWith("websiteMusic:")) {
        savedTime = Number(window.name.split(":")[1]) || 0;
    }

    music.addEventListener("loadedmetadata", () => {
        music.currentTime = savedTime % music.duration;
    });

    function saveMusicTime() {
        try {
            sessionStorage.setItem(key, music.currentTime);
        } catch (error) {}

        window.name = "websiteMusic:" + music.currentTime;
    }

    function startMusic() {
        if (activeVideos.size === 0) {
            music.play().catch(() => {});
        }
    }

    function pauseMusic(video) {
        activeVideos.add(video);
        music.pause();
        saveMusicTime();
    }

    function resumeMusic(video) {
        activeVideos.delete(video);
        startMusic();
    }

    music.addEventListener("timeupdate", saveMusicTime);

    window.addEventListener("pagehide", () => {
        saveMusicTime();
        music.pause();
    });

    window.addEventListener("pageshow", startMusic);

    document.addEventListener("click", startMusic);
    document.addEventListener("keydown", startMusic);

    // MP4 VIDEO CONTROL
    document.querySelectorAll("video").forEach(video => {
        video.addEventListener("play", () => pauseMusic(video));
        video.addEventListener("pause", () => resumeMusic(video));
        video.addEventListener("ended", () => resumeMusic(video));
    });

    // YOUTUBE VIDEO CONTROL
    const youtubeFrames = [...document.querySelectorAll("iframe")]
        .filter(frame =>
            frame.src.includes("youtube.com/embed/") ||
            frame.src.includes("youtube-nocookie.com/embed/")
        );

    if (youtubeFrames.length > 0) {
        youtubeFrames.forEach(frame => {
            const url = new URL(frame.src);
            url.searchParams.set("enablejsapi", "1");

            if (location.protocol === "http:" ||
                location.protocol === "https:") {
                url.searchParams.set("origin", location.origin);
            }

            frame.src = url.href;
        });

        function connectYouTube() {
            youtubeFrames.forEach(frame => {
                new YT.Player(frame, {
                    events: {
                        onStateChange: function(event) {
                            if (event.data === 1 || event.data === 3) {
                                pauseMusic(frame);
                            } else if (
                                event.data === 0 ||
                                event.data === 2 ||
                                event.data === 5
                            ) {
                                resumeMusic(frame);
                            }
                        },
                        onError: function() {
                            resumeMusic(frame);
                        }
                    }
                });
            });
        }

        if (window.YT && window.YT.Player) {
            connectYouTube();
        } else {
            window.onYouTubeIframeAPIReady = connectYouTube;

            const script = document.createElement("script");
            script.src = "https://www.youtube.com/iframe_api";
            document.head.appendChild(script);
        }
    }

    startMusic();
})();
