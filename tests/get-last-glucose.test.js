'use strict';

require('should');


describe('getLastGlucose', function ( ) {
    var getLastGlucose = require('../lib/glucose-get-last.js');
    
    it('should handle NS sgv fields', function () {
      var glucose_status = getLastGlucose([{date: 1467942845000, sgv: 100}, {date: 1467942544500, sgv: 95}, {date: 1467942244000, sgv: 85}, {date: 1467941944000, sgv: 70}]);
      //console.log(glucose_status);
      // the fixture's readings are 300500ms apart, not exactly 5m; minutesago is no longer
      // rounded to whole minutes, so the deltas are scaled by the real elapsed time
      glucose_status.delta.should.equal(4.99);
      glucose_status.glucose.should.equal(100);
      glucose_status.short_avgdelta.should.equal(7.49);
      glucose_status.long_avgdelta.should.equal(0);
    });
    it('should handle two receivers 30s and 3 mg/dL offset', function () {
      var glucose_status = getLastGlucose([{date: 1467942875000, sgv: 103}, {date: 1467942845000, sgv: 100}, {date: 1467942574500, sgv: 98}, {date: 1467942544500, sgv: 95}, {date: 1467942274000, sgv: 88}, {date: 1467942244000, sgv: 85}, {date: 1467941974000, sgv: 73}, {date: 1467941944000, sgv: 70}]);
      //console.log(glucose_status);
      // readings under 2.5m old are no longer averaged into `now`, so the second receiver's
      // 103 is reported as-is rather than merged with the first receiver's 100 into 101.5.
      // Both receivers' readings still contribute to the delta windows.
      glucose_status.delta.should.equal(6.13);
      glucose_status.glucose.should.equal(103);
      glucose_status.short_avgdelta.should.equal(8.15);
      glucose_status.long_avgdelta.should.equal(0);
    });
    it('should handle fields named glucose and calculate long_avgdelta', function () {
      var glucose_status = getLastGlucose([{"date": 1469509700000, "glucose": 97}, {"date": 1469509400000, "glucose": 94}, {"date": 1469509100000, "glucose": 87}, {"date": 1469508800000, "glucose": 81}, {"date": 1469508500000, "glucose": 78}, {"date": 1469508200000, "glucose": 78}, {"date": 1469507900000, "glucose": 81}, {"date": 1469507600000, "glucose": 84}, {"date": 1469507300000, "glucose": 87}, {"date": 1469507000000, "glucose": 93}, {"date": 1469506700000, "glucose": 102}, {"date": 1469506400000, "glucose": 104}, {"date": 1469506100000, "glucose": 99}, {"date": 1469505800000, "glucose": 81}, {"date": 1469505500000, "glucose": 76}, {date: 1469509700000, glucose: 97}]);
      //console.log(glucose_status);
      glucose_status.delta.should.equal(3);
      glucose_status.glucose.should.equal(97);
      glucose_status.short_avgdelta.should.equal(4.44);
      glucose_status.long_avgdelta.should.equal(2.86);
    });
    it('should take the time from date only, never from dateString', function () {
      // the dateString says 5 minutes earlier than date: the deltas follow date
      var glucose_status = getLastGlucose([{date: 1467942845000, dateString: "2016-07-08T01:49:05.000Z", sgv: 100}, {date: 1467942545000, dateString: "2016-07-08T01:44:05.000Z", sgv: 95}, {date: 1467942245000, dateString: "2016-07-08T01:39:05.000Z", sgv: 85}]);
      glucose_status.date.should.equal(1467942845000);
      glucose_status.delta.should.equal(5);
      glucose_status.short_avgdelta.should.equal(6.25);
    });
    it('should ignore a reading without date', function () {
      var glucose_status = getLastGlucose([{date: 1467942845000, sgv: 100}, {dateString: "2016-07-08T01:49:05.000Z", sgv: 95}, {date: 1467942245000, sgv: 85}, {date: 1467941945000, sgv: 70}]);
      glucose_status.date.should.equal(1467942845000);
      // only the readings 10 and 15 minutes ago count: (15/10*5 + 30/15*5) / 2, and none is in the last-delta window
      glucose_status.short_avgdelta.should.equal(8.75);
      glucose_status.delta.should.equal(8.75);
    });
    it('should give no deltas when the newest reading has no date', function () {
      var glucose_status = getLastGlucose([{dateString: "2016-07-08T01:54:05.000Z", sgv: 100}, {date: 1467942545000, sgv: 95}, {date: 1467942245000, sgv: 85}]);
      (typeof glucose_status.date).should.equal('undefined');
      glucose_status.glucose.should.equal(100);
      glucose_status.delta.should.equal(0);
      glucose_status.short_avgdelta.should.equal(0);
      glucose_status.long_avgdelta.should.equal(0);
    });
    it('should skip meter BG', function () {
      var glucose_status = getLastGlucose([{date: 1467942845000, glucose: null, mbg: 100}, {date: 1467942544500, sgv: 95}, {date: 1467942244000, sgv: 85}, {date: 1467941944000, sgv: 70}]);
      //console.log(glucose_status);
      glucose_status.delta.should.equal(9.98);
      glucose_status.glucose.should.equal(95);
      glucose_status.short_avgdelta.should.equal(11.24);
      glucose_status.long_avgdelta.should.equal(0);
    });
    it('should handle 1-minute readings', function () {
      // the averaging of sub-2.5m readings into `now` used to never terminate at this cadence:
      // it consumed the whole array, left every delta window empty, and pushed `date` far
      // enough into the past that determine-basal treated the BG as stale
      var data = [];
      for (var i = 0; i < 80; i++) {
        data.push({date: 1467942845000 - i * 60000, sgv: 100 - i});
      }
      var glucose_status = getLastGlucose(data);
      glucose_status.glucose.should.equal(100);
      glucose_status.date.should.equal(1467942845000);
      glucose_status.delta.should.equal(5);
      glucose_status.short_avgdelta.should.equal(5);
      glucose_status.long_avgdelta.should.equal(5);
    });
    it('should fall back to short_avgdelta when no reading is in the last-delta window', function () {
      // a CGM gap over the ~5m mark used to report delta 0, i.e. "flat", to determine-basal
      var glucose_status = getLastGlucose([{date: 1467942845000, sgv: 100}, {date: 1467942245000, sgv: 90}, {date: 1467941945000, sgv: 85}, {date: 1467941645000, sgv: 80}]);
      glucose_status.delta.should.equal(5);
      glucose_status.delta.should.equal(glucose_status.short_avgdelta);
    });
});
