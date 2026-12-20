require 'json'
require 'csv'
require 'open-uri'
require 'open3'

def refresh_snapshot(file)
  prefix = 'const series = '
  data = JSON.parse(File.read(file).delete_prefix(prefix))
  data.each do |id, old|
    next unless id.match?(/\A[A-Z0-9]+\z/)
    header, *records = CSV.parse(yield(id))
    unless header == ['observation_date', id] || header == ['DATE', id]
      raise "Unexpected response for #{id}"
    end
    raise "Incomplete #{id}" if records.length < old.length
    data[id] = records.map do |fields|
      date, value = fields
      unless fields.length == 2 && date&.match?(/\A\d{4}-\d{2}-01\z/)
        raise "Unexpected row for #{id}: #{fields.inspect}"
      end
      value = nil if value == '' || value == '.'
      if value && !value.match?(/\A-?\d+(\.\d+)?\z/)
        raise "Invalid number for #{id} on #{date}"
      end
      [date[0, 7], value && Float(value)]
    end
  end

  # Check the exact bytes the build will read before replacing the saved data.
  candidate = prefix + JSON.generate(data) + "\n"
  message, status = Open3.capture2e('node', File.join(__dir__, 'snapshot.js'), stdin_data: candidate)
  raise message unless status.success?
  File.write(file + '.tmp', candidate)
  File.rename(file + '.tmp', file)
end

if $PROGRAM_NAME == __FILE__
  refresh_snapshot(File.join(__dir__, '../data/data.js')) do |id|
    URI.open("https://fred.stlouisfed.org/graph/fredgraph.csv?id=#{id}&cosd=2015-01-01",
             open_timeout: 10, read_timeout: 20, &:read)
  end
  puts 'Updated all four series. Reload index.html.'
end
