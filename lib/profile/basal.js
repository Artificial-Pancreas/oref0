'use strict';

/* Smallest deliverable rate; AAPS ProfileSealed.validateSemantic uses the same floor. */
var MIN_BASAL_RATE = 0.01;

/* Whether a rate of the schedule is under MIN_BASAL_RATE, or not a number */
function hasRateBelowMinimum (schedules) {
    return schedules.some(entry => !(entry.rate >= MIN_BASAL_RATE));
}

/* Return basal rate(U / hr) at the provided timeOfDay; undefined for a schedule with a rate under MIN_BASAL_RATE */
function basalLookup (schedules, now) {

    var nowDate = now;

    if (typeof(now) === 'undefined') {
      nowDate = new Date();
    }

    var basalprofile_data = schedules.slice().sort((a, b) => a.i - b.i);
    if (hasRateBelowMinimum(basalprofile_data)) {
        // TODO - shared node - move this print to shared object.
        console.error("ERROR: bad basal schedule",schedules);
        return;
    }
    var basalRate = basalprofile_data[basalprofile_data.length-1].rate
    var nowMinutes = nowDate.getHours() * 60 + nowDate.getMinutes();

    for (var i = 0; i < basalprofile_data.length - 1; i++) {
        if ((nowMinutes >= basalprofile_data[i].minutes) && (nowMinutes < basalprofile_data[i + 1].minutes)) {
            basalRate = basalprofile_data[i].rate;
            break;
        }
    }
    return Math.round(basalRate*1000)/1000;
}


function maxDailyBasal (inputs) {
    var maxRate =
      inputs.basals.length
          ? inputs.basals.reduce((max, o) => // maxBy
            Number(o.rate) > Number(max.rate) ? o : max
          )
          : null;
    return (Number(maxRate.rate) *1000)/1000;
}

/*Return maximum daily basal rate(U / hr) from profile.basals */

function maxBasalLookup (inputs) {
    return inputs.settings.maxBasal;
}


exports.MIN_BASAL_RATE = MIN_BASAL_RATE;
exports.hasRateBelowMinimum = hasRateBelowMinimum;
exports.maxDailyBasal = maxDailyBasal;
exports.maxBasalLookup = maxBasalLookup;
exports.basalLookup = basalLookup;
