const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');

function environment() {
  const elements = new Map();
  function element(id = '') {
    if (!elements.has(id)) elements.set(id, {
      dataset: {}, style: {}, classList: (()=>{const values=new Set();return{add(v){values.add(v)},remove(v){values.delete(v)},toggle(v,force){const on=force===undefined?!values.has(v):Boolean(force);if(on)values.add(v);else values.delete(v);return on},contains(v){return values.has(v)}}})(),
      addEventListener(){}, appendChild(){}, append(){}, querySelector(){return element(id + '-child')},
      getBoundingClientRect(){return {width: 0, height: 0}},
      setPointerCapture(){}, textContent: '', value: '', innerHTML: ''
    });
    return elements.get(id);
  }
  class Buffer {
    constructor(channels, length, sampleRate) {
      if (length < 1) throw Error('Invalid buffer length');
      this.numberOfChannels = channels; this.length = length; this.sampleRate = sampleRate;
      this.duration = length / sampleRate;
      this.data = Array.from({length: channels}, () => new Float32Array(length));
    }
    getChannelData(channel) { return this.data[channel]; }
    copyToChannel(data, channel) { this.data[channel].set(data); }
  }
  class AudioContext { createBuffer(...args) { return new Buffer(...args); } }
  const document = {getElementById: element, querySelector: element, querySelectorAll(){return []}, createElement(){return element(Math.random())}};
  const window = {AudioContext, innerWidth: 1024, addEventListener(){}};
  const sandbox = {document, window, console, requestAnimationFrame(){return 1}, cancelAnimationFrame(){}, setTimeout(){}, clearTimeout(){}, Float32Array, Blob};
  vm.createContext(sandbox);
  vm.runInContext(fs.readFileSync('app/src/main/assets/js/app.js', 'utf8'), sandbox);
  const run = code => vm.runInContext(code, sandbox);
  run("assets.push({id:'a',name:'a.wav',buffer:ctx().createBuffer(1,100,100)});selectAsset('a');assets[0].buffer.getChannelData(0).fill(0.5)");
  return {run};
}

test('edit, undo and redo preserve history', () => {
  const {run} = environment();
  run("selection={start:0,end:.5};editAction('silence')");
  assert.equal(run('assets[0].buffer.getChannelData(0)[0]'), 0);
  run('undo()');
  assert.equal(run('assets[0].buffer.getChannelData(0)[0]'), 0.5);
  run('redo()');
  assert.equal(run('assets[0].buffer.getChannelData(0)[0]'), 0);
});

test('delete and paste at boundaries do not create empty buffers', () => {
  const {run} = environment();
  run("selection={start:0,end:.5};editAction('copy');editAction('delete')");
  assert.equal(run('assets[0].buffer.length'), 50);
  run("playhead=0;selection={start:0,end:0};editAction('paste')");
  assert.equal(run('assets[0].buffer.length'), 100);
  run("selection={start:.5,end:1};editAction('delete')");
  assert.equal(run('assets[0].buffer.length'), 50);
});

test('switching assets clears history', () => {
  const {run} = environment();
  run("selection={start:0,end:.5};editAction('silence');assets.push({id:'b',name:'b.wav',buffer:ctx().createBuffer(1,100,100)});selectAsset('b')");
  assert.equal(run('undoStack.length'), 0);
});


test('multitrack session enforces the twelve-track limit', () => {
  const {run} = environment();
  run("for(let i=0;i<13;i++) addToTimeline(assets[0])");
  assert.equal(run('timelineTracks.length'), 12);
});

test('split targets the selected clip, not an overlapping track', () => {
  const {run} = environment();
  run("addToTimeline(assets[0]);addToTimeline(assets[0]);timelineCursor=.5;document.getElementById('splitClip').onclick()");
  assert.equal(run('timelineTracks[0].clips.length'), 1);
  assert.equal(run('timelineTracks[1].clips.length'), 2);
  assert.equal(run('timelineTracks[1].clips[0].duration'), 0.5);
  assert.equal(run('timelineTracks[1].clips[1].sourceStart'), 0.5);
});

test('split outside selected clip leaves all tracks unchanged', () => {
  const {run} = environment();
  run("addToTimeline(assets[0]);addToTimeline(assets[0]);timelineTracks[1].clips[0].start=2;timelineCursor=.5;document.getElementById('splitClip').onclick()");
  assert.equal(run('timelineTracks[0].clips.length'), 1);
  assert.equal(run('timelineTracks[1].clips.length'), 1);
});

test('presets use valid effects and produce independent parameter objects', () => {
  const {run} = environment();
  assert.equal(run("Object.values(PRESET_FACTORIES).every(make => make().every(fx => !!PLUGIN_DEFS[fx.type]))"), true);
  assert.equal(run("(()=>{const a=PRESET_FACTORIES.radioVoice(),b=PRESET_FACTORIES.radioVoice();a[0].params.low=99;return b[0].params.low!==99})()"), true);
});

test('WAV encoder writes PCM header and interleaved samples', async () => {
  const {run} = environment();
  const blob = run("(()=>{const b=ctx().createBuffer(2,2,48000);b.getChannelData(0).set([1,-1]);b.getChannelData(1).set([0,.5]);return wavBlob(b)})()");
  const bytes = new Uint8Array(await blob.arrayBuffer());
  const view = new DataView(bytes.buffer);
  assert.equal(Buffer.from(bytes.subarray(0,4)).toString(), 'RIFF');
  assert.equal(Buffer.from(bytes.subarray(8,12)).toString(), 'WAVE');
  assert.equal(view.getUint16(22, true), 2);
  assert.equal(view.getUint32(24, true), 48000);
  assert.equal(view.getUint32(40, true), 8);
  assert.deepEqual([44,46,48,50].map(i => view.getInt16(i,true)), [32767,0,-32768,16383]);
});

test('selecting an asset returns to Waveform and closes FILES', () => {
  const {run} = environment();
  run("document.getElementById('app').classList.add('files-open');setMode('multi');selectAsset('a')");
  assert.equal(run('mode'), 'wave');
  assert.equal(run("document.getElementById('app').classList.contains('files-open')"), false);
  assert.equal(run("document.getElementById('app').classList.contains('files-collapsed')"), true);
});

test('mobile FILES and INSPECTOR panels can be opened and closed', () => {
  const {run} = environment();
  run("window.innerWidth=400;document.getElementById('filesToggle').onclick();");
  assert.equal(run("document.getElementById('app').classList.contains('files-open')"), true);
  run("document.getElementById('filesClose').onclick()");
  assert.equal(run("document.getElementById('app').classList.contains('files-open')"), false);
  run("document.getElementById('inspectorToggle').onclick()");
  assert.equal(run("document.getElementById('app').classList.contains('inspector-open')"), true);
  run("document.getElementById('inspectorClose').onclick()");
  assert.equal(run("document.getElementById('app').classList.contains('inspector-open')"), false);
});

test('desktop panels collapse independently', () => {
  const {run} = environment();
  run("window.innerWidth=1200;document.getElementById('filesToggle').onclick();document.getElementById('filesToggle').onclick();document.getElementById('inspectorToggle').onclick()");
  assert.equal(run("document.getElementById('app').classList.contains('files-collapsed')"), true);
  assert.equal(run("document.getElementById('app').classList.contains('inspector-collapsed')"), true);
});

test('tablet layout uses collapsible FILES and overlay INSPECTOR controls', () => {
  const {run} = environment();
  run("window.innerWidth=800;document.getElementById('filesToggle').onclick();document.getElementById('filesToggle').onclick();document.getElementById('inspectorToggle').onclick()");
  assert.equal(run("document.getElementById('app').classList.contains('files-collapsed')"), true);
  assert.equal(run("document.getElementById('app').classList.contains('inspector-open')"), true);
  run("document.getElementById('inspectorClose').onclick()");
  assert.equal(run("document.getElementById('app').classList.contains('inspector-open')"), false);
});

test('waveform peak data is cached by buffer, channel and display resolution', () => {
  const {run} = environment();
  run("assets[0].buffer.getChannelData(0).fill(0);assets[0].buffer.getChannelData(0)[0]=-.75;assets[0].buffer.getChannelData(0)[1]=.8");
  assert.equal(run("(()=>{const first=getWavePeaks(assets[0].buffer,0,10);const second=getWavePeaks(assets[0].buffer,0,10);return first===second})()"), true);
  assert.equal(run("getWavePeaks(assets[0].buffer,0,10).min[0]"), -0.75);
  assert.ok(Math.abs(run("getWavePeaks(assets[0].buffer,0,10).max[0]") - 0.8) < 1e-6);
  assert.equal(run("getWavePeaks(assets[0].buffer,0,20)!==getWavePeaks(assets[0].buffer,0,10)"), true);
});

test('wave playback starts at the cursor and loops the selected range or full asset', () => {
  const {run} = environment();
  const selected = run("JSON.stringify(getWavePlaybackRange(10,{start:2,end:5},3))");
  assert.deepEqual(JSON.parse(selected), {start:3,end:5,loopStart:2,loopEnd:5,hasSelection:true});
  const outside = run("JSON.stringify(getWavePlaybackRange(10,{start:2,end:5},7))");
  assert.deepEqual(JSON.parse(outside), {start:2,end:5,loopStart:2,loopEnd:5,hasSelection:true});
  const full = run("JSON.stringify(getWavePlaybackRange(10,{start:0,end:0},4))");
  assert.deepEqual(JSON.parse(full), {start:4,end:10,loopStart:0,loopEnd:10,hasSelection:false});
});
