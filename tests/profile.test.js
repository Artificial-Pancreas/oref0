'use strict';

require('should');
var _ = require('lodash');

describe('Profile', function ( ) {

    var baseInputs = {
        settings: {
            insulin_action_curve: 3
        }
        , basals: [
            {minutes: 0, rate: 1}
        ]
        , targets: {
            targets: [
                { offset: 0, high: 120, low: 100 }
            ]
        }
        , temptargets: [
        ]
        , isf: {
            sensitivities: [
                { offset: 0, sensitivity: 100 }
            ]
        }
        , carbratio: {
            units: 'grams'
            , schedule: [
                { offset: 0, ratio: 20 }
            ]
        }
    };

    it('should should create a profile from inputs', function () {
        var profile = require('../lib/profile')(baseInputs);
        profile.max_iob.should.equal(0);
        profile.dia.should.equal(3);
        profile.sens.should.equal(100);
        profile.current_basal.should.equal(1);
        profile.max_bg.should.equal(100);
        profile.min_bg.should.equal(100);
        profile.carb_ratio.should.equal(20);
    });


    var currentTime = new Date();
    var creationDate = new Date(currentTime.getTime() - (5 * 60 * 1000));

    it('should create a profile with temptarget set', function() {
        var profile = require('../lib/profile')(_.merge({}, baseInputs, { temptargets: [{'eventType':'Temporary Target', 'reason':'Eating Soon', 'targetTop':80, 'targetBottom':80, 'duration':20, 'created_at': creationDate}]}));
        profile.max_iob.should.equal(0);
        profile.dia.should.equal(3);
        profile.sens.should.equal(100);
        profile.current_basal.should.equal(1);
        profile.max_bg.should.equal(80);
        profile.min_bg.should.equal(80);
        profile.carb_ratio.should.equal(20);
        profile.temptargetSet.should.equal(true);
    });


    var pastDate = new Date(currentTime.getTime() - 90*60*1000);
    it('should create a profile ignoring an out of date temptarget', function() {
        var profile = require('../lib/profile')(_.merge({}, baseInputs, { temptargets: [{'eventType':'Temporary Target', 'reason':'Eating Soon', 'targetTop':80, 'targetBottom':80, 'duration':20, 'created_at': pastDate}]}));
        profile.max_iob.should.equal(0);
        profile.dia.should.equal(3);
        profile.sens.should.equal(100);
        profile.current_basal.should.equal(1);
        profile.max_bg.should.equal(100);
        profile.min_bg.should.equal(100);
        profile.carb_ratio.should.equal(20);
    });

    it('should create a profile ignoring a temptarget with 0 duration', function() {
        var profile = require('../lib/profile')(_.merge({}, baseInputs, { temptargets: [{'eventType':'Temporary Target', 'reason':'Eating Soon', 'targetTop':80, 'targetBottom':80, 'duration':0, 'created_at': creationDate}]}));
        profile.max_iob.should.equal(0);
        profile.dia.should.equal(3);
        profile.sens.should.equal(100);
        profile.current_basal.should.equal(1);
        profile.max_bg.should.equal(100);
        profile.min_bg.should.equal(100);
        profile.carb_ratio.should.equal(20);
    });


    it('should error with invalid DIA', function () {
        var profile = require('../lib/profile')(_.merge({}, baseInputs, {settings: {insulin_action_curve: 1}}));
        profile.should.equal(-1);
    });

    it('should error with a current basal of 0', function () {
        var profile = require('../lib/profile')(_.merge({}, baseInputs, {basals: [{minutes: 0, rate: 0}]}));
        profile.should.equal(-1);
    });


    it('should set the profile model from input', function () {
        var profile = require('../lib/profile')(_.merge({}, baseInputs, {model: 554}));
        profile.model.should.equal(554);
    });


});

describe('Profile for a passed time', function ( ) {

    // three schedule entries per day: 00:00, 08:00 and 16:00
    function inputsWith (extra) {
        var inputs = {
            settings: {
                insulin_action_curve: 3
            }
            , basals: [
                {i: 0, minutes: 0, rate: 1}
                , {i: 1, minutes: 480, rate: 2}
                , {i: 2, minutes: 960, rate: 3}
            ]
            , targets: {
                targets: [
                    { offset: 0, high: 120, low: 100 }
                    , { offset: 480, high: 130, low: 110 }
                    , { offset: 960, high: 140, low: 120 }
                ]
            }
            , temptargets: [
            ]
            , isf: {
                sensitivities: [
                    { offset: 0, sensitivity: 100 }
                    , { offset: 480, sensitivity: 80 }
                    , { offset: 960, sensitivity: 60 }
                ]
            }
            , carbratio: {
                units: 'grams'
                , schedule: [
                    { offset: 0, ratio: 20 }
                    , { offset: 480, ratio: 15 }
                    , { offset: 960, ratio: 10 }
                ]
            }
        };
        for (var key in extra) {
            inputs[key] = extra[key];
        }
        return inputs;
    }

    function logs ( ) {
        return { err: '', stdout: '', return_val: 0 };
    }

    // local times in each of the three entries: whatever the wall clock is when the test runs,
    // at least two of them are in another entry than "now"
    var times = [
        { time: new Date(2024, 0, 15, 4, 0, 0), basal: 1, target: 100, sens: 100, carb_ratio: 20 }
        , { time: new Date(2024, 0, 15, 12, 0, 0), basal: 2, target: 110, sens: 80, carb_ratio: 15 }
        , { time: new Date(2024, 0, 15, 20, 0, 0), basal: 3, target: 120, sens: 60, carb_ratio: 10 }
    ];

    it('should look the schedules up at the passed time, not at the wall clock', function () {
        times.forEach(function (expected) {
            var profile = require('../lib/profile')(logs(), inputsWith(), undefined, expected.time);
            profile.current_basal.should.equal(expected.basal);
            profile.min_bg.should.equal(expected.target);
            profile.max_bg.should.equal(expected.target);
            profile.sens.should.equal(expected.sens);
            profile.carb_ratio.should.equal(expected.carb_ratio);
        });
    });

    it('should error with a basal rate under the minimum, whether it is in effect or not', function () {
        times.forEach(function (expected) {
            var result = logs();
            var basals = [{i: 0, minutes: 0, rate: 1}, {i: 1, minutes: 480, rate: 0}, {i: 2, minutes: 960, rate: 3}];
            require('../lib/profile')(result, inputsWith({basals: basals}), undefined, expected.time).should.equal(-1);
            result.err.should.equal('bad basal schedule: a rate is below the minimum of 0.01 U/h');
        });
    });

    it('should accept the passed time as an ISO string', function () {
        times.forEach(function (expected) {
            var profile = require('../lib/profile')(logs(), inputsWith(), undefined, expected.time.toISOString());
            profile.current_basal.should.equal(expected.basal);
            profile.min_bg.should.equal(expected.target);
            profile.sens.should.equal(expected.sens);
            profile.carb_ratio.should.equal(expected.carb_ratio);
        });
    });

    it('should switch entries exactly at the schedule boundary', function () {
        var before = require('../lib/profile')(logs(), inputsWith(), undefined, new Date(2024, 0, 15, 7, 59, 59, 999));
        before.current_basal.should.equal(1);
        before.min_bg.should.equal(100);
        before.sens.should.equal(100);
        before.carb_ratio.should.equal(20);
        var at = require('../lib/profile')(logs(), inputsWith(), undefined, new Date(2024, 0, 15, 8, 0, 0, 0));
        at.current_basal.should.equal(2);
        at.min_bg.should.equal(110);
        at.sens.should.equal(80);
        at.carb_ratio.should.equal(15);
    });

    it('should look the carb ratio and the target up at the passed time', function () {
        var carbRatioLookup = require('../lib/profile/carbs');
        var targets = require('../lib/profile/targets');
        times.forEach(function (expected) {
            carbRatioLookup(logs(), inputsWith(), {}, expected.time).should.equal(expected.carb_ratio);
            targets.bgTargetsLookup(logs(), inputsWith(), {}, expected.time).min_bg.should.equal(expected.target);
        });
    });

    it('should set a temp target that is running at the passed time', function () {
        // expired long ago by the wall clock
        var time = new Date(2024, 0, 15, 12, 0, 0);
        var created_at = new Date(time.getTime() - 10 * 60 * 1000).toISOString();
        var profile = require('../lib/profile')(logs(), inputsWith({ temptargets: [{'eventType':'Temporary Target', 'reason':'Eating Soon', 'targetTop':80, 'targetBottom':80, 'duration':20, 'created_at': created_at}]}), undefined, time);
        profile.min_bg.should.equal(80);
        profile.max_bg.should.equal(80);
        profile.temptargetSet.should.equal(true);
    });

    it('should ignore a temp target that has expired at the passed time', function () {
        var time = new Date(2024, 0, 15, 12, 0, 0);
        var created_at = new Date(time.getTime() - 30 * 60 * 1000).toISOString();
        var profile = require('../lib/profile')(logs(), inputsWith({ temptargets: [{'eventType':'Temporary Target', 'reason':'Eating Soon', 'targetTop':80, 'targetBottom':80, 'duration':20, 'created_at': created_at}]}), undefined, time);
        profile.min_bg.should.equal(110);
        profile.max_bg.should.equal(110);
        (typeof profile.temptargetSet).should.equal('undefined');
    });

    it('should ignore a temp target that is running by the wall clock but starts after the passed time', function () {
        var time = new Date(2024, 0, 15, 12, 0, 0);
        var created_at = new Date(new Date().getTime() - 5 * 60 * 1000).toISOString();
        var profile = require('../lib/profile')(logs(), inputsWith({ temptargets: [{'eventType':'Temporary Target', 'reason':'Eating Soon', 'targetTop':80, 'targetBottom':80, 'duration':20, 'created_at': created_at}]}), undefined, time);
        profile.min_bg.should.equal(110);
        profile.max_bg.should.equal(110);
        (typeof profile.temptargetSet).should.equal('undefined');
    });

    it('should read the wall clock when no time is passed', function () {
        var now = new Date();
        var created_at = new Date(now.getTime() - 5 * 60 * 1000).toISOString();
        var profile = require('../lib/profile')(logs(), inputsWith({ temptargets: [{'eventType':'Temporary Target', 'reason':'Eating Soon', 'targetTop':80, 'targetBottom':80, 'duration':20, 'created_at': created_at}]}));
        profile.min_bg.should.equal(80);
        profile.temptargetSet.should.equal(true);
    });

});
