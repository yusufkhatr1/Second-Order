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
  # A new labor release can arrive before the other series.
  month = (Date.iso8601(data['CLF16OV'].last.first + '-01') >> 1).strftime('%Y-%m')
  csv['CLF16OV'] << "#{month}-01,150000\r\n"
  data['CLF16OV'] << [month, 150000]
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
  failures.each do |key, body, error|
    begin
      refresh_snapshot(file) { |id| id == key ? body : csv.fetch(id) }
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
  puts "Refresh passed #{failures.length} rejected downloads, preservation and independent release with gaps"
end
