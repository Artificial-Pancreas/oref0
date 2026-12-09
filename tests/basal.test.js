'use strict';

require('should');

var moment = require('moment');

describe('Basal', function ( ) {

    var basalprofile = [{'i': 0, 'start': '00:00:00', 'rate': 0.05, 'minutes': 0},
        {'i': 1, 'start': '00:15:00', 'rate': 2, 'minutes': 15 },
        {'i': 1, 'start': '00:45:00', 'rate': 0.5, 'minutes': 45 }];

 it('should find the right max daily basal', function() {

    var inputs = {'basals': basalprofile};
    var basal = require('../lib/profile/basal');
    var maxBasal = basal.maxDailyBasal(inputs);
    maxBasal.should.equal(2);

  });


 it('should find the right basal for a given moment', function() {

    var inputs = {'basals': basalprofile};
    var startingPoint = new Date(moment('2016-06-13 00:20:00.000').format());
    var startingPoint2 = new Date(moment('2016-06-13 01:00:00.000').format());
    var basal = require('../lib/profile/basal');
    var b = basal.basalLookup(basalprofile,startingPoint);
    b.should.equal(2);
    b = basal.basalLookup(basalprofile,startingPoint2);
    b.should.equal(0.5);

  });

 it('should reject a schedule with a rate under the minimum, at any position', function() {

    var basal = require('../lib/profile/basal');
    var moment0020 = new Date(moment('2016-06-13 00:20:00.000').format());
    var schedule = function (rates) {
        return rates.map(function (rate, i) { return {'i': i, 'start': '', 'rate': rate, 'minutes': i * 15}; });
    };

    basal.basalLookup(schedule([1, basal.MIN_BASAL_RATE, 0.5]), moment0020).should.equal(0.01);
    [[0, 2, 0.5], [1, 0, 0.5], [1, 2, 0], [1, 0.009, 0.5], [1, undefined, 0.5]].forEach(function (rates) {
        (typeof basal.basalLookup(schedule(rates), moment0020)).should.equal('undefined');
    });

  });

});
