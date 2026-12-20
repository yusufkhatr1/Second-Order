// Offline verification only. Never refresh live data or rewrite a build.
const {execFileSync} = require('node:child_process')
const run = (command, ...args) => execFileSync(command, args, {cwd:require('node:path').resolve(__dirname, '..'), stdio:'inherit'})
run(process.execPath, 'scripts/build.js', '--check')
run(process.execPath, '--test')
try {
  run('ruby', 'tests/refresh.test.rb')
} catch (error) {
  if (error.code !== 'ENOENT' || process.argv.includes('--require-ruby')) throw error
  console.warn('SKIPPED tests/refresh.test.rb (Ruby unavailable). Run with --require-ruby for release checks.')
}
