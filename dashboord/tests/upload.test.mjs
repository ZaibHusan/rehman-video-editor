// Run with Node 24 using npm run test:upload. All network calls are simulated.
import assert from 'node:assert/strict';
import { mock, test } from 'node:test';
import { setImmediate as nextTurn } from 'node:timers/promises';

const MiB = 1024 ** 2;
const chunkSize = 6 * MiB;
const requests = [];
const storage = new Map();
let tickets = 0;
mock.module('../src/api/axiosInstance.js', {
  namedExports: { resolveBackendUrl: () => 'http://localhost/api' },
});
mock.module('../src/api/cmsApi.js', {
  namedExports: {
    getUploadSignatureApi: async () => ({
      data: { data: {
        mode: 'cloudinary', cloudName: 'test', resourceType: 'video', chunkSize,
        folder: 'rehman-portfolio/cms', signature: 'ticket-' + ++tickets,
      } },
    }),
  },
});
const { createChunkedUploadTask } = await import('../src/utils/chunkedUpload.js');

globalThis.sessionStorage = {
  getItem: key => storage.get(key),
  setItem: (key, value) => storage.set(key, value),
  removeItem: key => storage.delete(key),
};
globalThis.XMLHttpRequest = class {
  upload = {};
  headers = {};
  open() {}
  setRequestHeader(key, value) { this.headers[key] = value; }
  send(data) {
    this.data = data;
    this.size = data.get('file').size;
    requests.push(this);
    if (this.timeout) this.deadline = setTimeout(() => this.abort(), this.timeout);
  }
  progress(bytes) {
    this.upload.onprogress({ loaded: bytes, total: this.size, lengthComputable: true });
  }
  abort() {
    this.aborted = true;
    this.onabort();
    this.onloadend();
  }
  finish() {
    assert.ok(!this.aborted);
    clearTimeout(this.deadline);
    this.progress(this.size);
    this.upload.onload();
    this.status = 200;
    const [, end, total] = this.headers['Content-Range'].match(/-(\d+)\/(\d+)$/);
    this.responseText = JSON.stringify(Number(end) + 1 === Number(total)
      ? { secure_url: 'https://res.cloudinary.com/test/video/upload/v1/video.mp4', public_id: 'video' }
      : { done: false });
    this.onload();
    this.onloadend();
  }
};

function setup(t, size) {
  requests.length = 0;
  tickets = 0;
  t.mock.timers.enable({ apis: ['Date', 'setTimeout'], now: 1000 });
  t.mock.method(performance, 'now', () => Date.now());
  const file = new File([new Uint8Array(size)], t.name + '.mp4', { type: 'video/mp4' });
  const progress = [];
  const start = async () => {
    const task = createChunkedUploadTask({ file, onProgress: event => progress.push(event) });
    const previous = requests.length;
    const result = task.run();
    for (let i = 0; requests.length === previous && i < 100; i++) await nextTurn();
    await nextTurn();
    return { task, result };
  };
  return { start, progress };
}

test('25.2 MB at 17 KB/s completes in five chunks without resending data', async t => {
  const size = Math.round(25.2 * MiB);
  const { start, progress } = setup(t, size);
  const { result } = await start();
  let sent = 0;
  for (let i = 0; i < 5; i++) {
    const xhr = requests[i];
    assert.equal(xhr.headers['Content-Range'], 'bytes ' + sent + '-' + (sent + xhr.size - 1) + '/' + size);
    for (let n = 17 * 1024; n < xhr.size; n += 17 * 1024) {
      t.mock.timers.tick(1000);
      xhr.progress(n);
      assert.ok(!xhr.aborted);
    }
    assert.equal(progress.at(-1).speedLabel, '17 KB/s');
    xhr.finish();
    sent += xhr.size;
    await nextTurn();
  }
  assert.equal((await result).publicId, 'video');
  assert.equal(sent, size);
  assert.equal(requests.length, 5);
  assert.equal(progress.at(-1).uploadedBytes, size);
});

test('a genuine stall retries only the unconfirmed chunk', async t => {
  const { start } = setup(t, 7 * MiB);
  const { result } = await start();
  requests[0].finish();
  await nextTurn();
  requests[1].progress(1024);
  t.mock.timers.tick(90_001);
  await nextTurn();
  assert.equal(requests[1].aborted, true);
  t.mock.timers.tick(1300);
  await nextTurn();
  assert.deepEqual(requests[2].headers, requests[1].headers);
  requests[2].finish();
  assert.equal((await result).publicId, 'video');
});

test('resume keeps confirmed bytes and renews stale authorization', async t => {
  const { start } = setup(t, 8 * MiB);
  const { task, result } = await start();
  requests[0].finish();
  await nextTurn();
  requests[1].progress(2000);
  task.pause();
  await assert.rejects(result, { code: 'PAUSED' });
  t.mock.timers.tick(50 * 60 * 1000);
  const resumed = await start();
  assert.deepEqual(requests[2].headers, requests[1].headers);
  assert.equal(requests[2].data.get('signature'), 'ticket-2');
  requests[2].finish();
  assert.equal((await resumed.result).publicId, 'video');
});
