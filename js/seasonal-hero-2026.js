(function () {
    'use strict';

    // Keep the seasonal homepage hero in sync with the UK calendar.
    // This file is external so it is permitted by the site's script-src 'self' CSP.
    var parts = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Europe/London',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
    }).formatToParts(new Date());

    var year = parts.find(function (part) { return part.type === 'year'; }).value;
    var month = parts.find(function (part) { return part.type === 'month'; }).value;
    var day = parts.find(function (part) { return part.type === 'day'; }).value;
    var date = year + '-' + month + '-' + day;

    if (date >= '2026-12-17' && date < '2027-01-01') {
        document.documentElement.classList.add('cc-winter-season');
    }
}());
