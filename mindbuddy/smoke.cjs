// Loads the built binary in Electron-as-Node and checks that a worker can read
// the main thread's stack while the main thread is blocked.
const { Worker, isMainThread, parentPort, workerData } = require('node:worker_threads')

if (isMainThread) {
  const bin = process.argv[2]
  const native = require(bin)
  for (const name of ['captureStackTrace', 'registerThread', 'threadPoll', 'getThreadsLastSeen']) {
    if (typeof native[name] !== 'function') throw new Error(`missing export ${name}`)
  }
  native.registerThread('main')
  const worker = new Worker(__filename, { workerData: { bin } })
  worker.on('message', (stacks) => {
    const frames = (stacks.main && stacks.main.frames) || []
    const names = frames.map((f) => f.function)
    console.log('main frames:', names.join(' < '))
    if (!names.includes('busyMainLoop')) {
      console.error('FAIL: busyMainLoop not in captured stack')
      process.exit(1)
    }
    console.log(`OK electron=${process.versions.electron} abi=${process.versions.modules} arch=${process.arch}`)
    process.exit(0)
  })
  worker.on('error', (err) => { console.error(err); process.exit(1) })
  worker.once('online', () => setTimeout(function busyMainLoop() {
    const end = Date.now() + 3000
    while (Date.now() < end) { /* block the event loop */ }
  }, 100))
} else {
  const native = require(workerData.bin)
  setTimeout(() => parentPort.postMessage(native.captureStackTrace()), 1000)
}
