require 'json'
require 'csv'
require 'open-uri'
require 'open3'

def validate_snapshot(source)
  message, status = Open3.capture2e('node', File.join(__dir__, 'snapshot.js'), stdin_data: source)
  raise message unless status.success?
end

def change_kind(old, month, value)
  return 'added' unless old.key?(month)
  return nil if old[month] == value
  return 'filled' if old[month].nil?
  return 'missing' if value.nil?
  'revised'
end

def revision_report(saved, candidate)
  require 'bigdecimal'
  units = {
    'CLF16OV' => 'thousands of people', 'HOUST' => 'thousands of units at an annual rate',
    'CIVPART' => 'percent', 'UNRATE' => 'percent'
  }
  units.each_with_object({}) do |(id, unit), report|
    old = saved.fetch(id).to_h
    rows = candidate.fetch(id)
    changes = []
    rows.each do |month, value|
      kind = change_kind(old, month, value)
      next unless kind
      prior = old[month]
      change = {month: month, kind: kind, before: prior, after: value}
      # Subtract published decimal rates without displaying binary rounding noise.
      change[:delta] = (BigDecimal(value.to_s) - BigDecimal(prior.to_s)).to_f if kind == 'revised'
      changes << change
    end
    revisions = changes.select { |change| change[:kind] == 'revised' }
    report[id] = {
      unit: unit, delta_unit: unit == 'percent' ? 'percentage points' : unit,
      saved_through: saved[id].last.first, candidate_through: rows.last.first,
      candidate_gaps: rows.select { |_, value| value.nil? }.map(&:first),
      overlap_months: old.size, revision_count: revisions.size,
      largest_revision: revisions.max_by { |change| change[:delta].abs }, changes: changes
    }
  end
end

def refresh_snapshot(file, dry_run: false)
  prefix = 'const series = '
  source = File.read(file)
  validate_snapshot(source) if dry_run
  saved = JSON.parse(source.delete_prefix(prefix))
  data = saved.dup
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
  validate_snapshot(candidate)
  return revision_report(saved, data) if dry_run

  File.write(file + '.tmp', candidate)
  File.rename(file + '.tmp', file)
end

if $PROGRAM_NAME == __FILE__
  abort 'Usage: ruby scripts/refresh.rb [--dry-run]' unless ARGV.empty? || ARGV == ['--dry-run']
  dry_run = ARGV == ['--dry-run']
  report = refresh_snapshot(File.join(__dir__, '../data/data.js'), dry_run: dry_run) do |id|
    URI.open("https://fred.stlouisfed.org/graph/fredgraph.csv?id=#{id}&cosd=2015-01-01",
             open_timeout: 10, read_timeout: 20, &:read)
  end
  puts(dry_run ? JSON.pretty_generate(report) : 'Updated all four series. Reload index.html.')
end
