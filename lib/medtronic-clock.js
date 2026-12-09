'use strict';

function getTime(minutes, now) {
    var baseTime;
    if (typeof(now) === 'undefined') {
        baseTime = new Date();
    } else {
        baseTime = new Date(now);
    }
    baseTime.setHours('00');
    baseTime.setMinutes('00');
    baseTime.setSeconds('00');    
    
    return baseTime.getTime() + minutes * 60 * 1000;
}

exports = module.exports = getTime;

