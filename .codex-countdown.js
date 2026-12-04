const fs = require('fs');
const path = 'pages/index/rehabSport.vue';
let src = fs.readFileSync(path, 'utf8');
const N = '\r\n';
const T = '\t';
function rep1(oldS, newS, tag) {
  const parts = src.split(oldS);
  if (parts.length !== 2) throw new Error(tag + ' count=' + (parts.length - 1));
  src = parts.join(newS);
  console.log('ok ' + tag);
}

// Fix 1a: add displayDurationSec computed right after canControlAction
const canControl = [
  T.repeat(2) + 'canControlAction: function () {',
  T.repeat(3) + 'if (!this.currentAction) return false',
  T.repeat(3) + "return this.currentAction.status === 'PENDING' || this.currentAction.status === 'PAUSED'",
  T.repeat(2) + '},'
].join(N);
const withDisplay = canControl + N + [
  T.repeat(2) + 'displayDurationSec: function () {',
  T.repeat(3) + 'if (this.remainingSeconds > 0) return this.remainingSeconds',
  T.repeat(3) + 'return this.currentAction ? (this.currentAction.targetDurationSec || 0) : 0',
  T.repeat(2) + '},'
].join(N);
rep1(canControl, withDisplay, '1a-add-displayDurationSec');

// Fix 1b: time-number binds to live countdown value
rep1('formattedTime(currentAction.targetDurationSec)', 'formattedTime(displayDurationSec)', '1b-template-binding');

// Fix 2: togglePause resume branch re-arm when remainingSeconds is 0
const resumeOld = [
  T.repeat(3) + '} else {',
  T.repeat(4) + 'this.startTimer()'
].join(N);
const resumeNew = [
  T.repeat(3) + '} else {',
  T.repeat(4) + 'if (this.remainingSeconds <= 0) {',
  T.repeat(5) + 'this.remainingSeconds = this.currentAction ? (this.currentAction.targetDurationSec || 0) : 0',
  T.repeat(4) + '}',
  T.repeat(4) + 'this.startTimer()'
].join(N);
rep1(resumeOld, resumeNew, '2-resume-rearm');

// assertions
if (src.split('formattedTime(displayDurationSec)').length - 1 !== 1) throw new Error('template binding bad');
if (src.split('displayDurationSec: function () {').length - 1 !== 1) throw new Error('computed count bad');
if (src.match(/this\.startTimer\(\)/g).length !== 3) throw new Error('startTimer call count changed');
if (src.match(/'\?{2,}'/g)) throw new Error('corrupted literal');

fs.writeFileSync(path, src, 'utf8');
console.log('COUNTDOWN FIX DONE');
