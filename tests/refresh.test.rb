require 'tmpdir'
require 'date'
require_relative '../scripts/refresh'

# Replay the saved histories as CSV without contacting FRED or writing to the repo.
prefix = 'const series = '
saved = File.read(File.join(__dir__, '../data/data.js'))
data = JSON.parse(saved.delete_prefix(prefix))
csv = {}
data.each do |id, rows|
  csv[id] = "observation_date,#{id}\r\n" + rows.map do |month, value|
    "#{month}-01,#{value || '.'}\r\n"
  end.join
end

Dir.mktmpdir do |dir|
  file = File.join(dir, 'data.js')
  File.write(file, saved)
  unchanged = refresh_snapshot(file, dry_run: true) { |id| csv.fetch(id) }
  raise 'Wrong series' unless unchanged.keys.sort == data.keys.sort
  unchanged.each do |id, report|
    raise "Unexpected change in #{id}" unless report[:changes].empty? &&
      report[:revision_count].zero? && report[:largest_revision].nil? &&
      report[:overlap_months] == data[id].length &&
      report[:candidate_gaps] == data[id].to_h.select { |_, value| value.nil? }.keys
  end

  # A new labor release can arrive before the other series.
  month = (Date.iso8601(data['CLF16OV'].last.first + '-01') >> 1).strftime('%Y-%m')
  csv['CLF16OV'] << "#{month}-01,150000\r\n"
  data['CLF16OV'] << [month, 150000]
  # Synthetic rate revisions, a lost observation, a filled gap and an unchanged zero.
  baseline = JSON.parse(saved.delete_prefix(prefix))
  baseline['CIVPART'].first(5).zip([62.5, 61.8, 0, nil, 0]) { |row, value| row[1] = value }
  original = prefix + JSON.generate(baseline)
  File.write(file, original)
  rates = csv['CIVPART'].lines
  ['62.6', '61.5', '.', '0', '0'].each_with_index do |value, i|
    rates[i+1] = "2015-0#{i+1}-01,#{value}\r\n"
  end
  preview = refresh_snapshot(file, dry_run: true) { |id| id == 'CIVPART' ? rates.join : csv.fetch(id) }
  rate = preview.fetch('CIVPART')
  expected = [
    {month: '2015-01', kind: 'revised', before: 62.5, after: 62.6, delta: 0.1},
    {month: '2015-02', kind: 'revised', before: 61.8, after: 61.5, delta: -0.3},
    {month: '2015-03', kind: 'missing', before: 0, after: nil},
    {month: '2015-04', kind: 'filled', before: nil, after: 0}
  ]
  raise 'Incorrect revisions' unless rate[:changes] == expected && rate[:revision_count] == 2 &&
    rate[:largest_revision] == expected[1] && rate[:delta_unit] == 'percentage points'
  labor = preview.fetch('CLF16OV')
  raise 'Incorrect new month' unless labor[:candidate_through] == month &&
    labor[:saved_through] == baseline['CLF16OV'].last.first && labor[:revision_count].zero? &&
    labor[:changes] == [{month: month, kind: 'added', before: nil, after: 150000}]
  raise 'Preview changed files' unless File.read(file) == original && Dir.children(dir) == ['data.js']
  File.write(file, saved)

  housing = csv.fetch('HOUST')
  cases = [
    [housing.sub('observation_date,HOUST', 'observation_date,OTHER,HOUST'), /Unexpected response/],
    [housing.sub('2015-01-01,', '2015-01-01,42,'), /Unexpected row/],
    [housing.sub('2015-01-01', '2015-01-15'), /Unexpected row/],
    [housing.sub('2015-02-01', '2015-01-01'), /expected .*2015-02/],
    [housing.lines[0...-1].join, /Incomplete HOUST/],
    [housing.sub(/,[^,\r\n]+\r\n\z/, ",.\r\n"), /missing latest/],
    [housing.sub(/2015-01-01,[^\r\n]*/, '2015-01-01,0x20'), /Invalid number/],
    [housing.sub(/2015-01-01,[^\r\n]*/, '2015-01-01,-1'), /HOUST invalid value/]
  ]
  failures = cases.map { |body, error| ['HOUST', body, error] }
  failures << ['UNRATE', csv['UNRATE'].sub(/2015-01-01,[^\r\n]*/, '2015-01-01,100.1'), /UNRATE invalid value/]
  failures.product([true, false]).each do |(key, body, error), dry_run|
    begin
      refresh_snapshot(file, dry_run: dry_run) { |id| id == key ? body : csv.fetch(id) }
    rescue RuntimeError => e
      raise unless error.match?(e.message)
    else
      raise "Accepted invalid CSV for #{key}: expected #{error}"
    end
    raise 'Changed saved snapshot on failure' unless File.read(file) == saved
  end

  csv['CIVPART'].sub!(/2015-01-01,[^\r\n]*/, '2015-01-01,')
  data['CIVPART'][0][1] = nil
  refresh_snapshot(file) { |id| csv.fetch(id) }
  raise 'Unexpected refreshed data' unless JSON.parse(File.read(file).delete_prefix(prefix)) == data
  raise 'Temporary files left behind' unless Dir.children(dir) == ['data.js']
  puts "Preview and refresh each rejected #{failures.length} invalid downloads. Revisions, gaps, preservation and independent release passed."
end
