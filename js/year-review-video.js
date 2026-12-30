(function () {
    'use strict';

    // Homepage Year in Review video. Nothing downloads until the visitor presses play.
    // Without JavaScript the native player controls are used instead.
    var holder = document.querySelector('[data-year-review]');
    if (!holder) return;

    var video = holder.querySelector('video');
    var button = holder.querySelector('button');

    function showCover() {
        video.controls = false;
        button.hidden = false;
    }

    button.addEventListener('click', function () {
        button.hidden = true;
        video.controls = true;
        video.focus();
        var started = video.play();
        if (started) started.catch(function () { /* The native controls stay available. */ });
    });

    // Return to the cover picture once the video finishes.
    video.addEventListener('ended', function () {
        if (document.fullscreenElement) document.exitFullscreen();
        video.load();
        showCover();
    });

    showCover();
}());
