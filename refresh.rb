require 'json'
require 'csv'
require 'open-uri'
Dir.chdir(__dir__)
file = 'data.js'
prefix = 'const series = '
data = JSON.parse(File.read(file).delete_prefix(prefix))
data.each do |id, old|
  next unless id.match?(/\A[A-Z0-9]+\z/)
  csv = URI.open("https://fred.stlouisfed.org/graph/fredgraph.csv?id=#{id}&cosd=2015-01-01", open_timeout: 10, read_timeout: 20, &:read)
  table = CSV.parse(csv, headers: true)
  raise "Unexpected response for #{id}" unless table.headers.last == id
  rows = table.map do |r|
    date, value = r.fields
    [date[0,7], [nil, '', '.'].include?(value) ? nil : Float(value)]
  end
  rows.each_with_index do |(date, value), i|
    raise "Unexpected month #{date}" unless date == format('%04d-%02d', 2015+i/12, i%12+1)
    raise "Invalid value" if value && !value.finite?
  end
  raise "Incomplete #{id}" if rows.length < old.length || rows.last.last.nil?
  data[id] = rows
end
File.write(file+'.tmp', prefix + JSON.generate(data) + "\n")
File.rename(file+'.tmp',file)
puts 'Updated all four series. Reload index.html.'
