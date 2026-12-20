// Offline verification only. Never refresh live data or rewrite a build.
const {execFileSync} = require('node:child_process')
const run = (command, ...args) => execFileSync(command, args, {cwd:__dirname, stdio:'inherit'})
run(process.execPath, 'build.js', '--check')
run(process.execPath, '--test')
try {
  run('ruby', 'refresh.test.rb')
} catch (error) {
  if (error.code !== 'ENOENT' || process.argv.includes('--require-ruby')) throw error
  console.warn('SKIPPED refresh.test.rb (Ruby unavailable). Run with --require-ruby for release checks.')
}
