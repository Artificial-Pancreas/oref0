'use strict';

require('should');

var moment = require('moment');
var iob = require('../lib/iob');
var find_insulin = require('../lib/iob/history');

describe('IOB', function() {

    it('should calculate IOB', function() {

        var basalprofile = [{
            'i': 0,
            'start': '00:00:00',
            'rate': 1,
            'minutes': 0
        }];

        var now = Date.now(),
            timestamp = new Date(now).toISOString(),
            inputs = {
                clock: timestamp,
                history: [{
                    _type: 'Bolus',
                    amount: 2,
                    timestamp: timestamp
                }],
                profile: {
                    dia: 3,
                    //bolussnooze_dia_divisor: 2,
                    basalprofile: basalprofile,
                    current_basal: 1,
                    max_daily_basal: 1
                }

            };

        var rightAfterBolus = iob(inputs)[0];
        rightAfterBolus.iob.should.equal(2);
        //rightAfterBolus.bolussnooze.should.equal(2);

        var hourLaterInputs = inputs;
        hourLaterInputs.clock = new Date(now + (60 * 60 * 1000)).toISOString();
        var hourLater = iob(hourLaterInputs)[0];
        hourLater.iob.should.be.lessThan(1.45);
        //hourLater.bolussnooze.should.be.lessThan(.5);
        hourLater.iob.should.be.greaterThan(0);
        hourLater.activity.should.be.greaterThan(0.01);
        hourLater.activity.should.be.lessThan(0.02);

        var afterDIAInputs = inputs;
        afterDIAInputs.clock = new Date(now + (3 * 60 * 60 * 1000)).toISOString();
        var afterDIA = iob(afterDIAInputs)[0];

        afterDIA.iob.should.equal(0);
        //afterDIA.bolussnooze.should.equal(0);
    });

    it('should calculate IOB with Ultra-fast curve', function() {

        var basalprofile = [{
            'i': 0,
            'start': '00:00:00',
            'rate': 1,
            'minutes': 0
        }];

        var now = Date.now(),
            timestamp = new Date(now).toISOString(),
            inputs = {
                clock: timestamp,
                history: [{
                    _type: 'Bolus',
                    amount: 2,
                    timestamp: timestamp
                }],
                profile: {
                    dia: 5,
                    //bolussnooze_dia_divisor: 2,
                    basalprofile: basalprofile,
                    current_basal: 1,
                    max_daily_basal: 1,
                    curve: 'ultra-rapid'
                }
            };

        var rightAfterBolus = iob(inputs)[0];

        rightAfterBolus.iob.should.equal(2);
        //rightAfterBolus.bolussnooze.should.equal(2);

        var hourLaterInputs = inputs;
        hourLaterInputs.clock = new Date(now + (60 * 60 * 1000)).toISOString();
        var hourLater = iob(hourLaterInputs)[0];
        hourLater.iob.should.be.lessThan(1.6);
        hourLater.iob.should.be.greaterThan(1.3);

        //hourLater.bolussnooze.should.be.lessThan(1.7);
        hourLater.iob.should.be.greaterThan(0);
        hourLater.activity.should.be.greaterThan(0.006);
        hourLater.activity.should.be.lessThan(0.015);

        var afterDIAInputs = inputs;
        afterDIAInputs.clock = new Date(now + (5 * 60 * 60 * 1000)).toISOString();
        var afterDIA = iob(afterDIAInputs)[0];
        afterDIA.iob.should.equal(0);
        //afterDIA.bolussnooze.should.equal(0);
    });

    it('should calculate IOB with Ultra-fast peak setting of 55', function() {

        var basalprofile = [{
            'i': 0,
            'start': '00:00:00',
            'rate': 1,
            'minutes': 0
        }];

        var now = Date.now(),
            timestamp = new Date(now).toISOString(),
            inputs = {
                clock: timestamp,
                history: [{
                    _type: 'Bolus',
                    amount: 1,
                    timestamp: timestamp
                }],
                profile: {
                    dia: 5,
                    insulinPeakTime: 55,
                    //bolussnooze_dia_divisor: 2,
                    basalprofile: basalprofile,
                    current_basal: 1,
                    max_daily_basal: 1,
                    curve: 'ultra-rapid'
                }
            };

        var rightAfterBolus = iob(inputs)[0];
        rightAfterBolus.iob.should.equal(1);
        //rightAfterBolus.bolussnooze.should.equal(1);

        var hourLaterInputs = inputs;
        hourLaterInputs.clock = new Date(now + (60 * 60 * 1000)).toISOString();
        var hourLater = iob(hourLaterInputs)[0];
        hourLater.iob.should.be.lessThan(0.75);
        //hourLater.bolussnooze.should.be.lessThan(0.75);
        hourLater.iob.should.be.greaterThan(0);
        hourLater.activity.should.be.greaterThan(0.0065);
        hourLater.activity.should.be.lessThan(0.008);

        var afterDIAInputs = inputs;
        afterDIAInputs.clock = new Date(now + (5 * 60 * 60 * 1000)).toISOString();
        var afterDIA = iob(afterDIAInputs)[0];

        afterDIA.iob.should.equal(0);
        //afterDIA.bolussnooze.should.equal(0);
    });

    it('should calculate IOB with Ultra-fast curve peak setting of 65', function() {

        var basalprofile = [{
            'i': 0,
            'start': '00:00:00',
            'rate': 1,
            'minutes': 0
        }];

        var now = Date.now(),
            timestamp = new Date(now).toISOString(),
            inputs = {
                clock: timestamp,
                history: [{
                    _type: 'Bolus',
                    amount: 1,
                    timestamp: timestamp
                }],
                profile: {
                    dia: 5,
                    insulinPeakTime: 65,
                    useCustomPeakTime: true,
                    //bolussnooze_dia_divisor: 2,
                    basalprofile: basalprofile,
                    current_basal: 1,
                    max_daily_basal: 1,
                    curve: 'ultra-rapid'
                }
            };

        var rightAfterBolus = iob(inputs)[0];
        rightAfterBolus.iob.should.equal(1);
        //rightAfterBolus.bolussnooze.should.equal(1);

        var hourLaterInputs = inputs;
        hourLaterInputs.clock = new Date(now + (60 * 60 * 1000)).toISOString();
        var hourLater = iob(hourLaterInputs)[0];
        hourLater.iob.should.be.lessThan(0.77);
        //hourLater.bolussnooze.should.be.lessThan(0.36);
        hourLater.iob.should.be.greaterThan(0.72);
        //hourLater.bolussnooze.should.be.greaterThan(0.354);

        hourLater.activity.should.be.greaterThan(0.0055);
        hourLater.activity.should.be.lessThan(0.007);

        var afterDIAInputs = inputs;
        afterDIAInputs.clock = new Date(now + (5 * 60 * 60 * 1000)).toISOString();
        var afterDIA = iob(afterDIAInputs)[0];

        afterDIA.iob.should.equal(0);
        //afterDIA.bolussnooze.should.equal(0);
    });

    it('should calculate IOB with Ultra-rapid curve peak setting of 75', function() {

        var basalprofile = [{
            'i': 0,
            'start': '00:00:00',
            'rate': 1,
            'minutes': 0
        }];

        var now = Date.now(),
            timestamp = new Date(now).toISOString(),
            inputs = {
                clock: timestamp,
                history: [{
                    _type: 'Bolus',
                    amount: 1,
                    timestamp: timestamp
                }],
                profile: {
                    dia: 5,
                    insulinPeakTime: 75,
                    useCustomPeakTime: true,
                    //bolussnooze_dia_divisor: 2,
                    basalprofile: basalprofile,
                    current_basal: 1,
                    max_daily_basal: 1,
                    curve: 'ultra-rapid'
                }
            };

        var rightAfterBolus = iob(inputs)[0];
        rightAfterBolus.iob.should.equal(1);
        //rightAfterBolus.bolussnooze.should.equal(1);

        var hourLaterInputs = inputs;
        hourLaterInputs.clock = new Date(now + (60 * 60 * 1000)).toISOString();
        var hourLater = iob(hourLaterInputs)[0];
        hourLater.iob.should.be.lessThan(0.81);
        //hourLater.bolussnooze.should.be.lessThan(0.5);
        hourLater.iob.should.be.greaterThan(0.76);
        //hourLater.bolussnooze.should.be.greaterThan(0.40);

        hourLater.iob.should.be.greaterThan(0);
        hourLater.activity.should.be.greaterThan(0.0047);
        hourLater.activity.should.be.lessThan(0.007);

        var afterDIAInputs = inputs;
        afterDIAInputs.clock = new Date(now + (5 * 60 * 60 * 1000)).toISOString();
        var afterDIA = iob(afterDIAInputs)[0];

        afterDIA.iob.should.equal(0);
        //afterDIA.bolussnooze.should.equal(0);
    });

    it('should calculate IOB with Ultra-rapid curve peak setting of 44 and DIA = 6', function() {

        var basalprofile = [{
            'i': 0,
            'start': '00:00:00',
            'rate': 1,
            'minutes': 0
        }];

        var now = Date.now(),
            timestamp = new Date(now).toISOString(),
            inputs = {
                clock: timestamp,
                history: [{
                    _type: 'Bolus',
                    amount: 1,
                    timestamp: timestamp
                }],
                profile: {
                    dia: 6,
                    insulinPeakTime: 44,
                    useCustomPeakTime: true,
                    //bolussnooze_dia_divisor: 2,
                    basalprofile: basalprofile,
                    current_basal: 1,
                    max_daily_basal: 1,
                    curve: 'ultra-rapid'
                }
            };

        var rightAfterBolus = iob(inputs)[0];
        rightAfterBolus.iob.should.equal(1);
        //rightAfterBolus.bolussnooze.should.equal(1);

        var hourLaterInputs = inputs;
        hourLaterInputs.clock = new Date(now + (60 * 60 * 1000)).toISOString();
        var hourLater = iob(hourLaterInputs)[0];
        hourLater.iob.should.be.lessThan(0.59);
        //hourLater.bolussnooze.should.be.lessThan(0.23);

        hourLater.iob.should.be.greaterThan(0.57);
        //hourLater.bolussnooze.should.be.greaterThan(0.21);

        hourLater.activity.should.be.greaterThan(0.007);
        hourLater.activity.should.be.lessThan(0.0085);

        var afterDIAInputs = inputs;
        afterDIAInputs.clock = new Date(now + (6 * 60 * 60 * 1000)).toISOString();
        var afterDIA = iob(afterDIAInputs)[0];

        afterDIA.iob.should.equal(0);
        //afterDIA.bolussnooze.should.equal(0);
    });

    it('should calculate IOB with Rapid-acting', function() {

        var basalprofile = [{
            'i': 0,
            'start': '00:00:00',
            'rate': 1,
            'minutes': 0
        }];

        var now = Date.now(),
            timestamp = new Date(now).toISOString(),
            inputs = {
                clock: timestamp,
                history: [{
                    _type: 'Bolus',
                    amount: 1,
                    timestamp: timestamp
                }],
                profile: {
                    dia: 5,
                    //bolussnooze_dia_divisor: 2,
                    basalprofile: basalprofile,
                    current_basal: 1,
                    max_daily_basal: 1,
                    curve: 'rapid-acting'
                }
            };

        var rightAfterBolus = iob(inputs)[0];
        rightAfterBolus.iob.should.equal(1);
        //rightAfterBolus.bolussnooze.should.equal(1);

        var hourLaterInputs = inputs;
        hourLaterInputs.clock = new Date(now + (60 * 60 * 1000)).toISOString();
        var hourLater = iob(hourLaterInputs)[0];
        hourLater.iob.should.be.lessThan(0.8);
        //hourLater.bolussnooze.should.be.lessThan(.8);
        hourLater.iob.should.be.greaterThan(0);

        var afterDIAInputs = inputs;
        afterDIAInputs.clock = new Date(now + (5 * 60 * 60 * 1000)).toISOString();
        var afterDIA = iob(afterDIAInputs)[0];

        afterDIA.iob.should.equal(0);
        //afterDIA.bolussnooze.should.equal(0);
    });

    it('should force minimum 5 hour DIA with Rapid-acting', function() {

        var basalprofile = [{
            'i': 0,
            'start': '00:00:00',
            'rate': 1,
            'minutes': 0
        }];

        var now = Date.now(),
            timestamp = new Date(now).toISOString(),
            inputs = {
                clock: timestamp,
                history: [{
                    _type: 'Bolus',
                    amount: 1,
                    timestamp: timestamp
                }],
                profile: {
                    dia: 5,
                    //bolussnooze_dia_divisor: 2,
                    basalprofile: basalprofile,
                    current_basal: 1,
                    max_daily_basal: 1,
                    curve: 'rapid-acting'
                }
            };

        var hourLaterInputs = inputs;
        hourLaterInputs.clock = new Date(now + (4 * 60 * 60 * 1000)).toISOString();

        var hourLaterWith5 = iob(hourLaterInputs)[0];

        console.error(hourLaterWith5.iob);

        hourLaterInputs.profile.dia = 3;

        var hourLaterWith4 = iob(hourLaterInputs)[0];

        console.error(hourLaterWith4.iob);

        hourLaterWith4.iob.should.equal(hourLaterWith5.iob);
    });

    //it('should snooze fast if bolussnooze_dia_divisor is high', function() {

        //var now = Date.now(),
            //timestamp = new Date(now).toISOString(),
            //inputs = {
                //clock: timestamp,
                //history: [{
                    //_type: 'Bolus',
                    //amount: 1,
                    //timestamp: timestamp
                //}],
                //profile: {
                    //dia: 3,
                    //bolussnooze_dia_divisor: 10
                //}
            //};

        //var snoozeInputs = inputs;
        //snoozeInputs.clock = new Date(now + (20 * 60 * 1000)).toISOString();
        //var snooze = iob(snoozeInputs)[0];
        //snooze.bolussnooze.should.equal(0);
    //});

    it('should calculate IOB with Temp Basals', function() {

        var basalprofile = [{
            'i': 0,
            'start': '00:00:00',
            'rate': 1,
            'minutes': 0
        }];
        var now = Date.now(),
            timestamp = new Date(now).toISOString(),
            timestamp30mAgo = new Date(now - (30 * 60 * 1000)).toISOString(),
            timestamp60mAgo = new Date(now - (60 * 60 * 1000)).toISOString(),
            inputs = {
                clock: timestamp,
                history: [{
                    _type: 'TempBasal',
                    rate: 2,
                    date: timestamp30mAgo,
                    timestamp: timestamp30mAgo
                }, {
                    _type: 'TempBasalDuration',
                    'duration (min)': 30,
                    date: timestamp30mAgo,
                    timestamp: timestamp30mAgo
                }, {
                    _type: 'TempBasalDuration',
                    'duration (min)': 30,
                    date: timestamp60mAgo,
                    timestamp: timestamp60mAgo
                }, {
                    _type: 'TempBasal',
                    rate: 2,
                    date: timestamp60mAgo,
                    timestamp: timestamp60mAgo
                }],
                profile: {
                    dia: 3,
                    current_basal: 1,
                    max_daily_basal: 1,
                    //bolussnooze_dia_divisor: 2,
                    'basalprofile': basalprofile
                }
            };

        var iobInputs = inputs;
        var iobNow = iob(iobInputs)[0];

        //console.log(iobNow);
        iobNow.iob.should.be.lessThan(1);
        iobNow.iob.should.be.greaterThan(0.5);
    });

    it('should calculate IOB with Temp Basals and a basal profile', function() {

        var startingPoint = moment('2016-06-13 01:00:00.000');
        var timestamp = startingPoint.format();
        var timestampEarly = startingPoint.subtract(30, 'minutes').format();

        var basalprofile = [{
                'i': 0,
                'start': '00:00:00',
                'rate': 2,
                'minutes': 0
            },
            {
                'i': 1,
                'start': '01:00:00',
                'rate': 1,
                'minutes': 60
            }
        ];

        var inputs = {
            clock: timestamp,
            history: [{
                _type: 'TempBasal',
                rate: 2,
                date: timestamp,
                timestamp: timestamp
            }, {
                _type: 'TempBasalDuration',
                'duration (min)': 30,
                date: timestamp,
                timestamp: timestamp,
            }, {
                _type: 'TempBasalDuration',
                'duration (min)': 30,
                date: timestampEarly,
                timestamp: timestampEarly,
            }, {
                _type: 'TempBasal',
                rate: 2,
                date: timestampEarly,
                timestamp: timestampEarly
            }],
            profile: {
                dia: 3,
                //bolussnooze_dia_divisor: 2,
                basalprofile: basalprofile
            }
        };

        var hourLaterInputs = inputs;
        hourLaterInputs.clock = moment('2016-06-13 01:30:00.000');
        var hourLater = iob(hourLaterInputs)[0];
        hourLater.iob.should.be.lessThan(0.5);
        hourLater.iob.should.be.greaterThan(0.4);
    });

    it('should calculate IOB with Temp Basals that overlap midnight and a basal profile', function() {

        var basalprofile = [{
                'i': 0,
                'start': '00:00:00',
                'rate': 2,
                'minutes': 0
            },
            {
                'i': 1,
                'start': '00:15:00',
                'rate': 1,
                'minutes': 15
            },
            {
                'i': 2,
                'start': '00:45:00',
                'rate': 0.5,
                'minutes': 45
            }
        ];

        var startingPoint = moment('2016-06-13 00:15:00.000');
        var timestamp = startingPoint.format();
        var timestampEarly = startingPoint.subtract(30, 'minutes').format(),
            inputs = {
                clock: timestamp,
                history: [{
                    _type: 'TempBasal',
                    rate: 2,
                    date: timestamp,
                    timestamp: timestamp
                }, {
                    _type: 'TempBasalDuration',
                    'duration (min)': 30,
                    date: timestamp,
                    timestamp: timestamp
                }, {
                    _type: 'TempBasalDuration',
                    'duration (min)': 30,
                    date: timestampEarly,
                    timestamp: timestampEarly
                }, {
                    _type: 'TempBasal',
                    rate: 2,
                    date: timestampEarly,
                    timestamp: timestampEarly
                }],
                profile: {
                    dia: 3,
                    current_basal: 0.1,
                    max_daily_basal: 1,
                    //bolussnooze_dia_divisor: 2,
                    basalprofile: basalprofile
                }
            };

        var hourLaterInputs = inputs;
        hourLaterInputs.clock = moment('2016-06-13 00:45:00.000'); //new Date(now + (30 * 60 * 1000)).toISOString();
        var hourLater = iob(hourLaterInputs)[0];

        hourLater.iob.should.be.lessThan(0.8);
        hourLater.iob.should.be.greaterThan(0.7);
    });

    it('should calculate IOB with Temp Basals that overlap each other', function() {

        var basalprofile = [{
            'i': 0,
            'start': '00:00:00',
            'rate': 1,
            'minutes': 0
        }];

        var startingPoint = moment('2016-06-13 00:30:00.000');
        var timestamp = startingPoint;
        var timestampEarly = startingPoint.clone().subtract(30, 'minutes');

        var inputs = {
            clock: timestamp,
            history: [{
                _type: 'TempBasalDuration',
                'duration (min)': 30,
                date: timestampEarly.unix(),
                timestamp: timestampEarly.format()
            }, {
                _type: 'TempBasal',
                rate: 2,
                date: timestampEarly.unix(),
                timestamp: timestampEarly.format()
            }],
            profile: {
                dia: 3,
                current_basal: 0.1,
                max_daily_basal: 1,
                //bolussnooze_dia_divisor: 2,
                basalprofile: basalprofile
            }
        };

        var hourLater = iob(inputs)[0];

        var timestampEarly2 = startingPoint.clone().subtract(29, 'minutes');
        var timestampEarly3 = startingPoint.clone().subtract(28, 'minutes');

        var inputs = {
            clock: timestamp,
            history: [{
                _type: 'TempBasalDuration',
                'duration (min)': 30,
                date: timestampEarly.unix(),
                timestamp: timestampEarly.format()
            }, {
                _type: 'TempBasal',
                rate: 2,
                date: timestampEarly.unix(),
                timestamp: timestampEarly.format()
            }],
            profile: {
                dia: 3,
                current_basal: 0.1,
                max_daily_basal: 1,
                //bolussnooze_dia_divisor: 2,
                basalprofile: basalprofile
            }
        };

        var hourLaterInputs = inputs;
        hourLaterInputs.clock = moment('2016-06-13 00:30:00.000');
        var hourLater = iob(hourLaterInputs)[0];

        var inputs = {
            clock: timestamp,
            history: [{
                _type: 'TempBasalDuration',
                'duration (min)': 30,
                date: timestampEarly.unix(),
                timestamp: timestampEarly.format()
            }, {
                _type: 'TempBasal',
                rate: 2,
                date: timestampEarly.unix(),
                timestamp: timestampEarly.format()
            }, {
                _type: 'TempBasalDuration',
                'duration (min)': 30,
                date: timestampEarly2.unix(),
                timestamp: timestampEarly2.format()
            }, {
                _type: 'TempBasal',
                rate: 2,
                date: timestampEarly2.unix(),
                timestamp: timestampEarly2.format()
            }, {
                _type: 'TempBasalDuration',
                'duration (min)': 30,
                date: timestampEarly3.unix(),
                timestamp: timestampEarly3.format()
            }, {
                _type: 'TempBasal',
                rate: 2,
                date: timestampEarly3.unix(),
                timestamp: timestampEarly3.format()
            }],
            profile: {
                dia: 3,
                current_basal: 0.1,
                max_daily_basal: 1,
                //bolussnooze_dia_divisor: 2,
                basalprofile: basalprofile
            }
        };

        var hourLaterWithOverlap = iob(inputs)[0];

        hourLater.iob.should.be.greaterThan(hourLaterWithOverlap.iob - 0.05);
        hourLater.iob.should.be.lessThan(hourLaterWithOverlap.iob + 0.05);
    });

    it('should calculate IOB with Temp Basals that overlap midnight and a basal profile, part deux', function() {

        var basalprofile = [{
                'i': 0,
                'start': '00:00:00',
                'rate': 2,
                'minutes': 0
            },
            {
                'i': 1,
                'start': '00:15:00',
                'rate': 0.1,
                'minutes': 15
            },
            {
                'i': 1,
                'start': '00:30:00',
                'rate': 2,
                'minutes': 30
            },
            {
                'i': 1,
                'start': '00:45:00',
                'rate': 0.1,
                'minutes': 45
            }
        ];

        var startingPoint = moment('2016-06-13 23:45:00.000');
        var timestamp = startingPoint.format();
        var timestampEarly = startingPoint.subtract(30, 'minutes').format(),
            inputs = {
                clock: timestamp,
                history: [{
                    _type: 'TempBasalDuration',
                    'duration (min)': 60,
                    date: timestamp,
                    timestamp: timestamp
                }, {
                    _type: 'TempBasal',
                    rate: 2,
                    date: timestamp,
                    timestamp: timestamp
                }],
                profile: {
                    dia: 3,
                    current_basal: 0.1,
                    max_daily_basal: 1,
                    //bolussnooze_dia_divisor: 2,
                    basalprofile: basalprofile
                }
            };

        var hourLaterInputs = inputs;
        hourLaterInputs.clock = moment('2016-06-14 00:45:00.000');
        var hourLater = iob(hourLaterInputs)[0];

        hourLater.iob.should.be.lessThan(1);
        hourLater.iob.should.be.greaterThan(0.8);
    });

    it('should calculate IOB without counting time pump suspended at end of basal', function() {

        var basalprofile = [{
            'i': 0,
            'start': '00:00:00',
            'rate': 1,
            'minutes': 0
        }];
        var now = Date.now(),
            timestamp = new Date(now).toISOString(),
            timestamp15mAgo = new Date(now - (15 * 60 * 1000)).toISOString(),
            timestamp30mAgo = new Date(now - (30 * 60 * 1000)).toISOString(),
            timestamp45mAgo = new Date(now - (45 * 60 * 1000)).toISOString(),
            timestamp60mAgo = new Date(now - (60 * 60 * 1000)).toISOString(),
            timestamp75mAgo = new Date(now - (75 * 60 * 1000)).toISOString(),

            inputs = {
                clock: timestamp,
                history: [{
                    _type: 'TempBasalDuration',
                    'duration (min)': 15,
                    date: timestamp45mAgo,
                    timestamp: timestamp45mAgo
                }, {
                    _type: 'TempBasal',
                    rate: 0,
                    date: timestamp45mAgo,
                    timestamp: timestamp45mAgo
                }, {
                    _type: 'TempBasalDuration',
                    'duration (min)': 15,
                    date: timestamp60mAgo,
                    timestamp: timestamp60mAgo
                }, {
                    _type: 'TempBasal',
                    rate: 2,
                    date: timestamp60mAgo,
                    timestamp: timestamp60mAgo
                }],
                profile: {
                    dia: 3,
                    current_basal: 1,
                    suspend_zeros_iob: true,
                    max_daily_basal: 1,
                    //bolussnooze_dia_divisor: 2,
                    'basalprofile': basalprofile
                }
            };

        var iobInputs = inputs;

        // Calculate IOB with inputs that will be the same as
        var iobNowWithoutSuspend = iob(iobInputs)[0];

        inputs = {
            clock: timestamp,
            history: [{
                _type: 'TempBasalDuration',
                'duration (min)': 30,
                date: timestamp60mAgo,
                timestamp: timestamp60mAgo
            }, {
                _type: 'TempBasal',
                rate: 2,
                date: timestamp60mAgo,
                timestamp: timestamp60mAgo
            }, {
                _type: 'PumpSuspend',
                date: timestamp45mAgo,
                timestamp: timestamp45mAgo
            }, {
                _type: 'PumpResume',
                date: timestamp30mAgo,
                timestamp: timestamp30mAgo
            }],
            profile: {
                dia: 3,
                current_basal: 1,
                suspend_zeros_iob: true,
                max_daily_basal: 1,
                //bolussnooze_dia_divisor: 2,
                'basalprofile': basalprofile
            }
        };

        iobInputs = inputs;

        var iobNowWithSuspend = iob(iobInputs)[0];

        iobNowWithSuspend.iob.should.equal(iobNowWithoutSuspend.iob);
    });

    it('should calculate IOB without counting time pump suspended in middle of basal', function() {

        var basalprofile = [{
            'i': 0,
            'start': '00:00:00',
            'rate': 1,
            'minutes': 0
        }];
        var now = Date.now(),
            timestamp = new Date(now).toISOString(),
            timestamp15mAgo = new Date(now - (15 * 60 * 1000)).toISOString(),
            timestamp30mAgo = new Date(now - (30 * 60 * 1000)).toISOString(),
            timestamp45mAgo = new Date(now - (45 * 60 * 1000)).toISOString(),
            timestamp60mAgo = new Date(now - (60 * 60 * 1000)).toISOString(),
            timestamp75mAgo = new Date(now - (75 * 60 * 1000)).toISOString(),

            inputs = {
                clock: timestamp,
                history: [{
                    _type: 'TempBasalDuration',
                    'duration (min)': 15,
                    date: timestamp30mAgo,
                    timestamp: timestamp30mAgo
                }, {
                    _type: 'TempBasal',
                    rate: 2,
                    date: timestamp30mAgo,
                    timestamp: timestamp30mAgo
                }, {
                    _type: 'TempBasalDuration',
                    'duration (min)': 15,
                    date: timestamp45mAgo,
                    timestamp: timestamp45mAgo
                }, {
                    _type: 'TempBasal',
                    rate: 0,
                    date: timestamp45mAgo,
                    timestamp: timestamp45mAgo
                }, {
                    _type: 'TempBasalDuration',
                    'duration (min)': 15,
                    date: timestamp60mAgo,
                    timestamp: timestamp60mAgo
                }, {
                    _type: 'TempBasal',
                    rate: 2,
                    date: timestamp60mAgo,
                    timestamp: timestamp60mAgo
                }],
                profile: {
                    dia: 5,
                    current_basal: 1,
                    suspend_zeros_iob: true,
                    max_daily_basal: 1,
                    //bolussnooze_dia_divisor: 2,
                    'basalprofile': basalprofile
                }
            };

        var iobInputs = inputs;

        var iobNowWithoutSuspend = iob(iobInputs)[0];

        inputs = {
                clock: timestamp,
                history: [{
                    _type: 'TempBasalDuration',
                    'duration (min)': 45,
                    date: timestamp60mAgo,
                    timestamp: timestamp60mAgo
                }, {
                    _type: 'TempBasal',
                    rate: 2,
                    date: timestamp60mAgo,
                    timestamp: timestamp60mAgo
                }, {
                    _type: 'PumpSuspend',
                    date: timestamp45mAgo,
                    timestamp: timestamp45mAgo
                }, {
                    _type: 'PumpResume',
                    date: timestamp30mAgo,
                    timestamp: timestamp30mAgo
                }],
                profile: {
                    dia: 5,
                    current_basal: 1,
                    suspend_zeros_iob: true,
                    max_daily_basal: 1,
                    //bolussnooze_dia_divisor: 2,
                    'basalprofile': basalprofile
                }
            };

        iobInputs = inputs;

        var iobNowWithSuspend = iob(iobInputs)[0];

        iobNowWithSuspend.iob.should.equal(iobNowWithoutSuspend.iob);
    });

    it('should calculate IOB without counting time pump suspended surrounding a basal', function() {

        var basalprofile = [{
            'i': 0,
            'start': '00:00:00',
            'rate': 1,
            'minutes': 0
        }];
        var now = Date.now(),
            timestamp = new Date(now).toISOString(),
            timestamp15mAgo = new Date(now - (15 * 60 * 1000)).toISOString(),
            timestamp30mAgo = new Date(now - (30 * 60 * 1000)).toISOString(),
            timestamp45mAgo = new Date(now - (45 * 60 * 1000)).toISOString(),
            timestamp60mAgo = new Date(now - (60 * 60 * 1000)).toISOString(),
            timestamp75mAgo = new Date(now - (75 * 60 * 1000)).toISOString(),
            timestamp90mAgo = new Date(now - (90 * 60 * 1000)).toISOString(),

            inputs = {
                clock: timestamp,
                history: [{
                    _type: 'TempBasalDuration',
                    'duration (min)': 15,
                    date: timestamp30mAgo,
                    timestamp: timestamp30mAgo
                }, {
                    _type: 'TempBasal',
                    rate: 2,
                    date: timestamp30mAgo,
                    timestamp: timestamp30mAgo
                }, {
                    _type: 'TempBasalDuration',
                    'duration (min)': 45,
                    date: timestamp75mAgo,
                    timestamp: timestamp75mAgo
                }, {
                    _type: 'TempBasal',
                    rate: 0,
                    date: timestamp75mAgo,
                    timestamp: timestamp75mAgo
                }, {
                    _type: 'TempBasalDuration',
                    'duration (min)': 15,
                    date: timestamp90mAgo,
                    timestamp: timestamp90mAgo
                }, {
                    _type: 'TempBasal',
                    rate: 2,
                    date: timestamp90mAgo,
                    timestamp: timestamp90mAgo
                }],
                profile: {
                    dia: 3,
                    current_basal: 1,
                    suspend_zeros_iob: true,
                    max_daily_basal: 1,
                    //bolussnooze_dia_divisor: 2,
                    'basalprofile': basalprofile
                }
            };

        var iobInputs = inputs;

        var iobNowWithoutSuspend = iob(iobInputs)[0];

        inputs = {
            clock: timestamp,
            history: [{
                _type: 'PumpResume',
                date: timestamp30mAgo,
                timestamp: timestamp30mAgo
            }, {
                _type: 'TempBasalDuration',
                'duration (min)': 30,
                date: timestamp45mAgo,
                timestamp: timestamp45mAgo
            }, {
                _type: 'TempBasal',
                rate: 2,
                date: timestamp45mAgo,
                timestamp: timestamp45mAgo
            }, {
                _type: 'TempBasalDuration',
                'duration (min)': 15,
                date: timestamp60mAgo,
                timestamp: timestamp60mAgo
            }, {
                _type: 'TempBasal',
                rate: 2,
                date: timestamp60mAgo,
                timestamp: timestamp60mAgo
            }, {
                _type: 'PumpSuspend',
                date: timestamp75mAgo,
                timestamp: timestamp75mAgo
            }, {
                _type: 'TempBasalDuration',
                'duration (min)': 30,
                date: timestamp90mAgo,
                timestamp: timestamp90mAgo
            }, {
                _type: 'TempBasal',
                rate: 2,
                date: timestamp90mAgo,
                timestamp: timestamp90mAgo
            }],
            profile: {
                dia: 3,
                current_basal: 1,
                suspend_zeros_iob: true,
                max_daily_basal: 1,
                //bolussnooze_dia_divisor: 2,
                'basalprofile': basalprofile
            }
        };

        iobInputs = inputs;

        var iobNowWithSuspend = iob(iobInputs)[0];

        iobNowWithSuspend.iob.should.equal(iobNowWithoutSuspend.iob);
    });

    it('should calculate IOB without counting time pump suspended at beginning of basal', function() {

        var basalprofile = [{
            'i': 0,
            'start': '00:00:00',
            'rate': 1,
            'minutes': 0
        }];
        var now = Date.now(),
            timestamp = new Date(now).toISOString(),
            timestamp15mAgo = new Date(now - (15 * 60 * 1000)).toISOString(),
            timestamp30mAgo = new Date(now - (30 * 60 * 1000)).toISOString(),
            timestamp45mAgo = new Date(now - (45 * 60 * 1000)).toISOString(),
            timestamp60mAgo = new Date(now - (60 * 60 * 1000)).toISOString(),
            timestamp75mAgo = new Date(now - (75 * 60 * 1000)).toISOString(),

            inputs = {
                clock: timestamp,
                history: [{
                    _type: 'TempBasalDuration',
                    'duration (min)': 15,
                    date: timestamp30mAgo,
                    timestamp: timestamp30mAgo
                }, {
                    _type: 'TempBasal',
                    rate: 2,
                    date: timestamp30mAgo,
                    timestamp: timestamp30mAgo
                }, {
                    _type: 'TempBasalDuration',
                    'duration (min)': 15,
                    date: timestamp45mAgo,
                    timestamp: timestamp45mAgo
                }, {
                    _type: 'TempBasal',
                    rate: 0,
                    date: timestamp45mAgo,
                    timestamp: timestamp45mAgo
                }],
                profile: {
                    dia: 3,
                    current_basal: 1,
                    suspend_zeros_iob: true,
                    max_daily_basal: 1,
                    //bolussnooze_dia_divisor: 2,
                    'basalprofile': basalprofile
                }
            };

        var iobInputs = inputs;

        var iobNowWithoutSuspend = iob(iobInputs)[0];

        inputs = {
            clock: timestamp,
            history: [{
                _type: 'PumpSuspend',
                date: timestamp45mAgo,
                timestamp: timestamp45mAgo
            }, {
                _type: 'TempBasalDuration',
                'duration (min)': 30,
                date: timestamp45mAgo,
                timestamp: timestamp45mAgo
            }, {
                _type: 'TempBasal',
                rate: 2,
                date: timestamp45mAgo,
                timestamp: timestamp45mAgo
            }, {
                _type: 'PumpResume',
                date: timestamp30mAgo,
                timestamp: timestamp30mAgo
            }],
            profile: {
                dia: 3,
                current_basal: 1,
                suspend_zeros_iob: true,
                max_daily_basal: 1,
                'basalprofile': basalprofile
            }
        };

        var iobInputs = inputs;

        var iobNowWithSuspend = iob(iobInputs)[0];

        iobNowWithSuspend.iob.should.equal(iobNowWithoutSuspend.iob);
    });

    describe('basal and bolus parts', function() {
        var at = function (hours, minutes) { return new Date(2026, 2, 10, hours, minutes, 0).toISOString(); };
        var run = function (history) {
            return iob({
                clock: at(6, 0),
                history: history,
                profile: { dia: 5, current_basal: 1, max_daily_basal: 1, basalprofile: [{ i: 0, start: '00:00:00', rate: 1, minutes: 0 }] }
            })[0];
        };

        it('should count a bolus as a bolus whatever its size', function() {
            var now = run([
                { _type: 'Bolus', amount: 0.05, timestamp: at(5, 50) },
                { _type: 'Bolus', amount: 0.05, timestamp: at(5, 40) }
            ]);
            now.bolusinsulin.should.equal(0.1);
            now.bolusiob.should.be.above(0.09);
            now.bolusiob.should.equal(now.iob);
            now.netbasalinsulin.should.equal(0);
            now.basaliob.should.equal(0);
        });

        it('should count a temp basal as basal', function() {
            var now = run([
                { _type: 'TempBasalDuration', 'duration (min)': 30, timestamp: at(5, 20) },
                { _type: 'TempBasal', rate: 3, timestamp: at(5, 20) }
            ]);
            now.netbasalinsulin.should.equal(1);
            now.basaliob.should.equal(now.iob);
            now.bolusinsulin.should.equal(0);
            now.bolusiob.should.equal(0);
        });
    });

    describe('basal schedule with a rate under the minimum', function() {
        var at = function (hours, minutes) { return new Date(2026, 2, 10, hours, minutes, 0).toISOString(); };
        var inputs = function (rates, history) {
            return {
                clock: at(10, 0),
                history: history,
                profile: {
                    dia: 6, current_basal: 0.5, max_daily_basal: 0.5,
                    basalprofile: rates.map(function (rate, i) { return { i: i, start: '', rate: rate, minutes: i * 120 }; })
                }
            };
        };
        var temp = [
            { _type: 'TempBasalDuration', 'duration (min)': 30, timestamp: at(9, 20) },
            { _type: 'TempBasal', rate: 3, timestamp: at(9, 20) }
        ];

        it('should throw for a schedule with a 0 U/h entry, wherever the entry is', function() {
            [[0.5, 0, 0.5], [0, 0.5, 0.5], [0.5, 0.5, 0], [0.5, 0.009, 0.5], [0.5, undefined, 0.5]].forEach(function (rates) {
                (function () { iob(inputs(rates, temp)); }).should.throw(/bad basal schedule: a rate is below the minimum of 0\.01 U\/h/);
            });
        });

        it('should throw for such a schedule without any temp basal in the history', function() {
            (function () { iob(inputs([0.5, 0, 0.5], [])); }).should.throw(/bad basal schedule/);
            (function () { find_insulin(inputs([0.5, 0, 0.5], [])); }).should.throw(/bad basal schedule/);
        });

        it('should count the temp basal against a schedule with every rate at the minimum or above', function() {
            var now = iob(inputs([0.5, 0.01, 0.5], temp))[0];
            now.netbasalinsulin.should.equal(1.25);
            now.basaliob.should.be.above(1);
        });

        it('should use current_basal when the schedule is empty', function() {
            var now = iob(inputs([], temp))[0];
            now.netbasalinsulin.should.equal(1.25);
        });
    });

    describe('temp basal pieces and suspensions at the edges', function() {
        var at = function (day, hours, minutes, seconds) { return new Date(2026, 2, day, hours, minutes, seconds || 0).toISOString(); };
        var run = function (clock, basalprofile, history) {
            return iob({
                clock: clock,
                history: history,
                profile: { dia: 10, current_basal: 1, suspend_zeros_iob: true, max_daily_basal: 5, basalprofile: basalprofile }
            })[0];
        };
        var flat = [{ i: 0, start: '00:00:00', rate: 1, minutes: 0 }];

        it('should use the scheduled rate at the resume for a temp basal moved to it', function() {
            // suspended before the history starts, until 23:00:10; the zero temp runs to 23:00:30
            var basalprofile = [
                { i: 0, start: '00:00:00', rate: 1, minutes: 0 },
                { i: 1, start: '23:00:00', rate: 5, minutes: 1380 }
            ];
            var resume = { _type: 'PumpResume', timestamp: at(9, 23, 0, 10) };
            var without = run(at(10, 6, 0), basalprofile, [resume]);
            var withTemp = run(at(10, 6, 0), basalprofile, [
                resume,
                { _type: 'TempBasalDuration', 'duration (min)': 20, timestamp: at(9, 22, 40, 30) },
                { _type: 'TempBasal', rate: 0, timestamp: at(9, 22, 40, 30) }
            ]);
            // 20 seconds at 5 U/h less is one 0.05 U step; at the 1 U/h of 22:40 it would be none
            (Math.round((withTemp.netbasalinsulin - without.netbasalinsulin) * 1000) / 1000).should.equal(-0.05);
        });

        it('should cut a temp basal at every schedule boundary inside it', function() {
            var basalprofile = [
                { i: 0, start: '00:00:00', rate: 1, minutes: 0 },
                { i: 1, start: '10:00:00', rate: 1, minutes: 600 },
                { i: 2, start: '10:10:00', rate: 3, minutes: 610 }
            ];
            var now = run(at(10, 10, 30), basalprofile, [
                { _type: 'TempBasalDuration', 'duration (min)': 31, timestamp: at(10, 9, 45) },
                { _type: 'TempBasal', rate: 1, timestamp: at(10, 9, 45) }
            ]);
            // 1 U/h is the schedule until 10:10, then 2 U/h under it for 6 minutes
            now.netbasalinsulin.should.equal(-0.2);
        });

        it('should take a suspend and a resume at the same instant as no suspension', function() {
            var same = run(at(10, 6, 0), flat, [
                { _type: 'PumpResume', timestamp: at(10, 5, 0) },
                { _type: 'PumpSuspend', timestamp: at(10, 5, 0) }
            ]);
            same.netbasalinsulin.should.equal(0);
            same.basaliob.should.equal(0);

            var suspension = [
                { _type: 'PumpResume', timestamp: at(10, 5, 0) },
                { _type: 'PumpSuspend', timestamp: at(10, 4, 30) }
            ];
            var once = run(at(10, 6, 0), flat, suspension);
            var again = run(at(10, 6, 0), flat, [{ _type: 'PumpSuspend', timestamp: at(10, 5, 0) }].concat(suspension));
            once.netbasalinsulin.should.equal(-0.5);
            again.netbasalinsulin.should.equal(once.netbasalinsulin);
            again.basaliob.should.equal(once.basaliob);
        });
    });

    describe('pump history records', function() {
        var at = function (minutes) { return new Date(new Date(2026, 2, 10, 12, 0, 0).getTime() + minutes * 60000).toISOString(); };
        var run = function (history, profile) {
            return iob({
                clock: at(0),
                history: history,
                profile: Object.assign({ dia: 6, current_basal: 1, max_daily_basal: 1, basalprofile: [{ i: 0, start: '00:00:00', rate: 1, minutes: 0 }] }, profile)
            });
        };
        var temp = function (minutes, rate, duration) {
            return [
                { _type: 'TempBasalDuration', 'duration (min)': duration, timestamp: at(minutes) },
                { _type: 'TempBasal', rate: rate, timestamp: at(minutes) }
            ];
        };

        it('should count no insulin for a temp basal without a duration record', function() {
            var recorded = run(temp(-10, 2, 5))[0];
            var withStray = run(temp(-10, 2, 5).concat([{ _type: 'TempBasal', rate: 4, timestamp: at(-40) }]))[0];
            recorded.netbasalinsulin.should.equal(0.1);
            withStray.netbasalinsulin.should.equal(0.1);
            withStray.basaliob.should.equal(recorded.basaliob);
        });

        it('should count a repeated record once', function() {
            var bolus = { _type: 'Bolus', id: 'a', amount: 1, timestamp: at(-20) };
            run([bolus, bolus])[0].bolusinsulin.should.equal(1);
            // without an id: the same type, time and amount
            run([{ _type: 'Bolus', amount: 1, timestamp: at(-20) }, { _type: 'Bolus', amount: 1, timestamp: at(-20) }])[0].bolusinsulin.should.equal(1);
            // two records of the same second are two boluses
            run([bolus, { _type: 'Bolus', id: 'b', amount: 1, timestamp: at(-20) }])[0].bolusinsulin.should.equal(2);
        });

        it('should read every record, in whatever order they come', function() {
            var now = run([
                { _type: 'PumpAlarm', timestamp: at(-50) },
                { _type: 'Bolus', amount: 1, timestamp: at(-40) },
                { _type: 'Bolus', amount: 3, timestamp: at(-60) }
            ])[0];
            now.bolusinsulin.should.equal(4);
            now.lastBolusTime.should.equal(new Date(at(-40)).getTime());
        });

        it('should leave out records after now, suspends and resumes too', function() {
            var none = run([], { suspend_zeros_iob: true });
            var ahead = run([
                { _type: 'PumpSuspend', timestamp: at(5) },
                { _type: 'Bolus', amount: 1, timestamp: at(3) }
            ], { suspend_zeros_iob: true });
            JSON.stringify(ahead).should.equal(JSON.stringify(none));
        });

        it('should keep the zero temp ahead while the pump is suspended', function() {
            var entries = run([{ _type: 'PumpSuspend', timestamp: at(-8) }], { suspend_zeros_iob: true });
            // an hour on, an hour of zero temp is missing on top of the 8 minutes suspended
            entries[12].iobWithZeroTemp.netbasalinsulin.should.be.below(entries[12].netbasalinsulin - 0.9);
        });

        it('should not take a negative duration for the last temp', function() {
            run(temp(-10, 2, -5))[0].lastTemp.date.should.equal(0);
        });

        it('should scale by autosens_max, as determine-basal does, for a half-basal exercise target of 100 or less', function() {
            var exercise = { exercise_mode: true, temptargetSet: true, min_bg: 120, max_bg: 120, autosens_max: 1.2 };
            // 2 U/h for 30 minutes against 1.2 U/h
            [80, 100, 50].forEach(function (halfBasalTarget) {
                run(temp(-40, 2, 30), Object.assign({ half_basal_exercise_target: halfBasalTarget }, exercise))[0].netbasalinsulin.should.equal(0.4);
            });
            // above 100 the ratio is its own: 60 / 80 = 0.75
            run(temp(-40, 2, 30), Object.assign({ half_basal_exercise_target: 160 }, exercise))[0].netbasalinsulin.should.equal(0.65);
        });
    });

    // the basal missed during a suspension is the scheduled rate at that time of day
    describe('suspension against a basal schedule with several rates', function() {
        var basalprofile = [
            { i: 0, start: '00:00:00', rate: 1, minutes: 0 },
            { i: 1, start: '12:00:00', rate: 2, minutes: 720 },
            { i: 2, start: '23:00:00', rate: 3, minutes: 1380 }
        ];
        var at = function (day, hours, minutes) { return new Date(2026, 2, day, hours, minutes, 0).toISOString(); };
        var run = function (history, dia) {
            return iob({
                clock: at(10, 6, 0),
                history: history,
                profile: { dia: dia || 5, current_basal: 1, suspend_zeros_iob: true, max_daily_basal: 3, basalprofile: basalprofile }
            })[0];
        };
        var zeroTemp = function (timestamp, minutes) {
            return [
                { _type: 'TempBasalDuration', 'duration (min)': minutes, timestamp: timestamp },
                { _type: 'TempBasal', rate: 0, timestamp: timestamp }
            ];
        };

        it('should count a suspension like a zero temp of the same span', function() {
            var suspended = run([
                { _type: 'PumpResume', timestamp: at(10, 5, 30) },
                { _type: 'PumpSuspend', timestamp: at(10, 5, 15) }
            ]);
            var zeroTemped = run(zeroTemp(at(10, 5, 15), 15));

            zeroTemped.basaliob.should.be.below(0);
            suspended.basaliob.should.equal(zeroTemped.basaliob);
            suspended.iob.should.equal(zeroTemped.iob);
        });

        it('should use the scheduled rate at its own time for the zero temp ahead', function() {
            // 06:00, 1 U/h scheduled: half an hour of zero temp is 0.5 U of basal not given
            var ticks = iob({
                clock: at(10, 6, 0),
                history: [],
                profile: { dia: 5, current_basal: 1, suspend_zeros_iob: true, max_daily_basal: 3, basalprofile: basalprofile }
            });

            ticks[6].iobWithZeroTemp.netbasalinsulin.should.equal(-0.5);
        });

        it('should count the time of a repeated suspend once', function() {
            var once = run([
                { _type: 'PumpResume', timestamp: at(10, 5, 30) },
                { _type: 'PumpSuspend', timestamp: at(10, 4, 30) }
            ]);
            var repeated = run([
                { _type: 'PumpResume', timestamp: at(10, 5, 30) },
                { _type: 'PumpSuspend', timestamp: at(10, 5, 0) },
                { _type: 'PumpSuspend', timestamp: at(10, 4, 45) },
                // the same instant twice
                { _type: 'PumpSuspend', timestamp: at(10, 4, 45) },
                { _type: 'PumpSuspend', timestamp: at(10, 4, 30) }
            ]);

            once.basaliob.should.be.below(0);
            repeated.basaliob.should.equal(once.basaliob);
            repeated.netbasalinsulin.should.equal(once.netbasalinsulin);
        });

        it('should report the last temp as recorded, whatever suspensions did to it', function() {
            var temp = [
                { _type: 'TempBasalDuration', 'duration (min)': 20, timestamp: at(10, 5, 10) },
                { _type: 'TempBasal', rate: 2, timestamp: at(10, 5, 10) }
            ];
            var recorded = run(temp).lastTemp;
            recorded.date.should.equal(new Date(at(10, 5, 10)).getTime());
            recorded.duration.should.equal(20);
            recorded.rate.should.equal(2);

            [
                // suspended and resumed inside the temp
                [{ _type: 'PumpResume', timestamp: at(10, 5, 25) }, { _type: 'PumpSuspend', timestamp: at(10, 5, 20) }],
                // the temp starts during a suspension and outlasts it
                [{ _type: 'PumpResume', timestamp: at(10, 5, 15) }, { _type: 'PumpSuspend', timestamp: at(10, 5, 0) }],
                // the temp lies inside a suspension
                [{ _type: 'PumpResume', timestamp: at(10, 5, 58) }, { _type: 'PumpSuspend', timestamp: at(10, 5, 0) }],
                // the temp starts during a suspension that is still open
                [{ _type: 'PumpSuspend', timestamp: at(10, 5, 0) }]
            ].forEach(function (suspension) {
                // pump history is newest first
                var history = suspension.concat(temp).sort(function (a, b) { return a.timestamp < b.timestamp ? 1 : a.timestamp > b.timestamp ? -1 : 0; });
                var lastTemp = run(history).lastTemp;
                lastTemp.date.should.equal(recorded.date);
                lastTemp.timestamp.should.equal(recorded.timestamp);
                lastTemp.duration.should.equal(20);
                lastTemp.rate.should.equal(2);
            });
        });

        it('should count a suspend repeated at the same instant once, with a temp basal across it', function() {
            var temp = [
                { _type: 'TempBasalDuration', 'duration (min)': 45, timestamp: at(10, 4, 20) },
                { _type: 'TempBasal', rate: 2, timestamp: at(10, 4, 20) }
            ];
            var once = run([
                { _type: 'PumpResume', timestamp: at(10, 5, 30) },
                { _type: 'PumpSuspend', timestamp: at(10, 4, 30) }
            ].concat(temp));
            var repeated = run([
                { _type: 'PumpResume', timestamp: at(10, 5, 30) },
                { _type: 'PumpSuspend', timestamp: at(10, 4, 45) },
                { _type: 'PumpSuspend', timestamp: at(10, 4, 45) },
                { _type: 'PumpSuspend', timestamp: at(10, 4, 30) }
            ].concat(temp));

            repeated.basaliob.should.equal(once.basaliob);
            repeated.netbasalinsulin.should.equal(once.netbasalinsulin);
        });

        it('should count a suspension from before the history like a zero temp of the same span', function() {
            // suspended from 8 hours before the clock (22:00 the day before) until the resume;
            // the insulin action lasts longer than that, so the earliest part still counts
            var suspended = run([
                { _type: 'PumpResume', timestamp: at(10, 5, 30) }
            ], 10);
            var zeroTemped = run(zeroTemp(at(9, 22, 0), 450), 10);

            zeroTemped.basaliob.should.be.below(0);
            suspended.basaliob.should.equal(zeroTemped.basaliob);
            suspended.iob.should.equal(zeroTemped.iob);
        });
    });

    it('should calculate IOB without counting time pump suspended when pump suspend prior to history start', function() {

        var basalprofile = [{
            'i': 0,
            'start': '00:00:00',
            'rate': 1,
            'minutes': 0
        }];
        var now = Date.now(),
            timestamp = new Date(now).toISOString(),
            timestamp15mAgo = new Date(now - (15 * 60 * 1000)).toISOString(),
            timestamp30mAgo = new Date(now - (30 * 60 * 1000)).toISOString(),
            timestamp45mAgo = new Date(now - (45 * 60 * 1000)).toISOString(),
            timestamp60mAgo = new Date(now - (60 * 60 * 1000)).toISOString(),
            timestamp75mAgo = new Date(now - (75 * 60 * 1000)).toISOString(),
            timestamp480mAgo = new Date(now - (480 * 60 * 1000)).toISOString(),

            inputs = {
                clock: timestamp,
                history: [{
                    _type: 'TempBasalDuration',
                    'duration (min)': 15,
                    date: timestamp45mAgo,
                    timestamp: timestamp45mAgo
                }, {
                    _type: 'TempBasal',
                    rate: 2,
                    date: timestamp45mAgo,
                    timestamp: timestamp45mAgo
                }, {
                    _type: 'TempBasalDuration',
                    'duration (min)': 435,
                    date: timestamp480mAgo,
                    timestamp: timestamp480mAgo
                }, {
                    _type: 'TempBasal',
                    rate: 0,
                    date: timestamp480mAgo,
                    timestamp: timestamp480mAgo
                }],
                profile: {
                    dia: 3,
                    current_basal: 1,
                    suspend_zeros_iob: true,
                    max_daily_basal: 1,
                    //bolussnooze_dia_divisor: 2,
                    'basalprofile': basalprofile
                }
            };

        var iobInputs = inputs;

        var iobNowWithoutSuspend = iob(iobInputs)[0];

        inputs = {
            clock: timestamp,
            history: [{
                _type: 'TempBasalDuration',
                'duration (min)': 30,
                date: timestamp60mAgo,
                timestamp: timestamp60mAgo
            }, {
                _type: 'TempBasal',
                rate: 2,
                date: timestamp60mAgo,
                timestamp: timestamp60mAgo
            }, {
                _type: 'PumpResume',
                date: timestamp45mAgo,
                timestamp: timestamp45mAgo
            }],
            profile: {
                dia: 3,
                current_basal: 1,
                suspend_zeros_iob: true,
                max_daily_basal: 1,
                //bolussnooze_dia_divisor: 2,
                'basalprofile': basalprofile
            }
        };

        iobInputs = inputs;

        var iobNowWithSuspend = iob(iobInputs)[0];

        iobNowWithSuspend.iob.should.equal(iobNowWithoutSuspend.iob);
    });

    it('should calculate IOB without counting time pump suspended when pump is currently suspended', function() {

        var basalprofile = [{
            'i': 0,
            'start': '00:00:00',
            'rate': 1,
            'minutes': 0
        }];
        var now = Date.now(),
            timestamp = new Date(now).toISOString(),
            timestamp15mAgo = new Date(now - (15 * 60 * 1000)).toISOString(),
            timestamp30mAgo = new Date(now - (30 * 60 * 1000)).toISOString(),
            timestamp45mAgo = new Date(now - (45 * 60 * 1000)).toISOString(),
            timestamp60mAgo = new Date(now - (60 * 60 * 1000)).toISOString(),
            timestamp75mAgo = new Date(now - (75 * 60 * 1000)).toISOString(),

            inputs = {
                clock: timestamp,
                history: [{
                    _type: 'TempBasalDuration',
                    'duration (min)': 15,
                    date: timestamp45mAgo,
                    timestamp: timestamp45mAgo
                }, {
                    _type: 'TempBasal',
                    rate: 2,
                    date: timestamp45mAgo,
                    timestamp: timestamp45mAgo
                }, {
                    _type: 'TempBasalDuration',
                    'duration (min)': 30,
                    date: timestamp30mAgo,
                    timestamp: timestamp30mAgo
                }, {
                    _type: 'TempBasal',
                    rate: 2,
                    date: timestamp30mAgo,
                    timestamp: timestamp30mAgo
                }],
                profile: {
                    dia: 3,
                    current_basal: 1,
                    suspend_zeros_iob: true,
                    max_daily_basal: 1,
                    //bolussnooze_dia_divisor: 2,
                    'basalprofile': basalprofile
                }
            };

        var iobInputs = inputs;

        var iobNowWithoutSuspend = iob(iobInputs)[0];

            inputs = {
                clock: timestamp,
                history: [{
                    _type: 'TempBasalDuration',
                    'duration (min)': 30,
                    date: timestamp45mAgo,
                    timestamp: timestamp45mAgo
                }, {
                    _type: 'TempBasal',
                    rate: 2,
                    date: timestamp45mAgo,
                    timestamp: timestamp45mAgo
                }, {
                    _type: 'PumpSuspend',
                    date: timestamp30mAgo,
                    timestamp: timestamp30mAgo
                }],
                profile: {
                    dia: 3,
                    current_basal: 1,
                    suspend_zeros_iob: true,
                    max_daily_basal: 1,
                    //bolussnooze_dia_divisor: 2,
                    'basalprofile': basalprofile
                }
            };

        var iobNowWithSuspend = iob(iobInputs)[0];

        iobNowWithSuspend.iob.should.equal(iobNowWithoutSuspend.iob);
    });

    it('should not report negative IOB with Temp Basals and a basal profile with drastic changes', function() {

        var basalprofile = [{
                'i': 0,
                'start': '00:00:00',
                'rate': 0.1,
                'minutes': 0
            },
            {
                'i': 1,
                'start': '00:30:00',
                'rate': 2,
                'minutes': 30
            }
        ];

        var startingPoint = new Date('2016-06-13 00:00:00.000');
        var startingPoint2 = new Date('2016-06-13 00:30:00.000');
        var endPoint = new Date('2016-06-13 01:00:00.000');

        var inputs = {
            clock: endPoint,
            history: [{
                _type: 'TempBasalDuration',
                'duration (min)': 30,
                date: startingPoint,
                timestamp: startingPoint
            }, {
                _type: 'TempBasal',
                rate: 0.1,
                date: startingPoint,
                timestamp: startingPoint
            }, {
                _type: 'TempBasal',
                rate: 2,
                date: startingPoint2,
                timestamp: startingPoint2
            }, {
                _type: 'TempBasalDuration',
                'duration (min)': 30,
                date: startingPoint2,
                timestamp: startingPoint2
            }],
            profile: {
                dia: 3,
                current_basal: 2,
                max_daily_basal: 2,
                //bolussnooze_dia_divisor: 2,
                'basalprofile': basalprofile
            }
        };

        var hourLaterInputs = inputs;
        var hourLater = iob(hourLaterInputs)[0];
        hourLater.iob.should.equal(0);
    });

    it('should calculate IOB with Temp Basal events that overlap', function() {

        var basalprofile = [{
            'i': 0,
            'start': '00:00:00',
            'rate': 1,
            'minutes': 0
        }];

        var now = Date.now(),
            timestamp30mAgo = new Date(now - (30 * 60 * 1000)).toISOString(),
            timestamp31mAgo = new Date(now - (31 * 60 * 1000)).toISOString(),
            inputs = {
                clock: timestamp30mAgo,
                history: [{
                    _type: 'TempBasalDuration',
                    'duration (min)': 30,
                    date: timestamp31mAgo,
                    timestamp: timestamp31mAgo
                }, {
                    _type: 'TempBasal',
                    rate: 2,
                    date: timestamp31mAgo,
                    timestamp: timestamp31mAgo
                }, {
                    _type: 'TempBasal',
                    rate: 2,
                    date: timestamp30mAgo,
                    timestamp: timestamp30mAgo
                }, {
                    _type: 'TempBasalDuration',
                    'duration (min)': 30,
                    date: timestamp30mAgo,
                    timestamp: timestamp30mAgo
                }],
                profile: {
                    dia: 3,
                    current_basal: 1,
                    max_daily_basal: 1,
                    'basalprofile': basalprofile
                }
            };

        var hourLaterInputs = inputs;
        hourLaterInputs.clock = new Date(now + (60 * 60 * 1000)).toISOString();
        var hourLater = iob(hourLaterInputs)[0];

        hourLater.iob.should.be.lessThan(1);
        hourLater.iob.should.be.greaterThan(0);
    });

    it('should calculate IOB with Temp Basals that are lower than base rate', function() {

        var basalprofile = [{
            'i': 0,
            'start': '00:00:00',
            'rate': 2,
            'minutes': 0
        }];

        var now = Date.now(),
            timestamp = new Date(now).toISOString(),
            timestampEarly = new Date(now - (30 * 60 * 1000)).toISOString(),
            inputs = {
                clock: timestamp,
                history: [{
                    _type: 'TempBasalDuration',
                    'duration (min)': 30,
                    date: timestampEarly,
                    timestamp: timestampEarly
                }, {
                    _type: 'TempBasal',
                    rate: 1,
                    date: timestampEarly,
                    timestamp: timestampEarly
                }, {
                    _type: 'TempBasal',
                    rate: 1,
                    date: timestamp,
                    timestamp: timestamp
                }, {
                    _type: 'TempBasalDuration',
                    'duration (min)': 30,
                    date: timestamp,
                    timestamp: timestamp
                }],
                profile: {
                    dia: 3,
                    current_basal: 2,
                    max_daily_basal: 2,
                    //bolussnooze_dia_divisor: 2,
                    'basalprofile': basalprofile
                }
            };

        var hourLaterInputs = inputs;
        hourLaterInputs.clock = new Date(now + (60 * 60 * 1000)).toISOString();
        var hourLater = iob(hourLaterInputs)[0];

        hourLater.iob.should.be.lessThan(0);
        hourLater.iob.should.be.greaterThan(-1);
    });

    it('should show 0 IOB with Temp Basals if duration is not found', function() {

        var now = Date.now(),
            timestamp = new Date(now).toISOString(),
            timestampEarly = new Date(now - (60 * 60 * 1000)).toISOString(),
            inputs = {
                clock: timestamp,
                history: [{
                    debug: "should show 0 IOB with Temp Basals if duration is not found",
                    _type: 'TempBasal',
                    rate: 2,
                    date: timestamp,
                    timestamp: timestamp
                }],
                profile: {
                    dia: 3,
                    current_basal: 1,
                    max_daily_basal: 1,
                    //bolussnooze_dia_divisor: 2
                }
            };

        var hourLaterInputs = inputs;
        hourLaterInputs.clock = new Date(now + (60 * 60 * 1000)).toISOString();
        var hourLater = iob(hourLaterInputs)[0];

        hourLater.iob.should.equal(0);
    });

    it('should show 0 IOB with Temp Basals if basal is percentage based', function() {

        var now = Date.now(),
            timestamp = new Date(now).toISOString(),
            timestampEarly = new Date(now - (60 * 60 * 1000)).toISOString(),
            inputs = {
                clock: timestamp,
                history: [{
                        _type: 'TempBasal',
                        temp: 'percent',
                        rate: 2,
                        date: timestamp,
                        timestamp: timestamp
                    },
                    {
                        _type: 'TempBasalDuration',
                        'duration (min)': 30,
                        date: timestamp,
                        timestamp: timestamp
                    }
                ],
                profile: {
                    dia: 3,
                    current_basal: 1,
                    max_daily_basal: 1,
                    //bolussnooze_dia_divisor: 2
                }
            };


        var hourLaterInputs = inputs;
        hourLaterInputs.clock = new Date(now + (60 * 60 * 1000)).toISOString();
        var hourLater = iob(hourLaterInputs)[0];

        hourLater.iob.should.equal(0);
    });

    it('should calculate IOB using a 4 hour duration', function() {

        var basalprofile = [{
            'i': 0,
            'start': '00:00:00',
            'rate': 1,
            'minutes': 0
        }];

        var now = Date.now(),
            timestamp = new Date(now).toISOString(),
            inputs = {
                clock: timestamp,
                history: [{
                    _type: 'Bolus',
                    amount: 1,
                    timestamp: timestamp
                }],
                profile: {
                    dia: 4,
                    //bolussnooze_dia_divisor: 2,
                    basalprofile: basalprofile,
                    current_basal: 1,
                    max_daily_basal: 1
                }

            };

        var rightAfterBolus = iob(inputs)[0];
        rightAfterBolus.iob.should.equal(1);
        //rightAfterBolus.bolussnooze.should.equal(1);

        var hourLaterInputs = inputs;
        hourLaterInputs.clock = new Date(now + (60 * 60 * 1000)).toISOString();
        var hourLater = iob(hourLaterInputs)[0];
        hourLater.iob.should.be.lessThan(1);
        //hourLater.bolussnooze.should.be.lessThan(.5);
        hourLater.iob.should.be.greaterThan(0);

        var after3hInputs = inputs;
        after3hInputs.clock = new Date(now + (3 * 60 * 60 * 1000)).toISOString();
        var after3h = iob(after3hInputs)[0];
        after3h.iob.should.be.greaterThan(0);

        var after4hInputs = inputs;
        after4hInputs.clock = new Date(now + (4 * 60 * 60 * 1000)).toISOString();
        var after4h = iob(after4hInputs)[0];
        after4h.iob.should.equal(0);
    });

});
