# Seeds 10,000 deterministic employees.
#
# Safe to run more than once: it does nothing if employees already exist, so it
# never wipes data an HR manager has edited. Set RESEED=1 to replace everything.
count = Integer(ENV.fetch("SEED_COUNT", 10_000))

if Employee.exists? && ENV["RESEED"].blank?
  puts "Employees already present (#{Employee.count}); skipping. Set RESEED=1 to replace them."
else
  Employee.delete_all if ENV["RESEED"].present?
  started = Process.clock_gettime(Process::CLOCK_MONOTONIC)
  EmployeeSeeder.call(count: count)
  elapsed = Process.clock_gettime(Process::CLOCK_MONOTONIC) - started
  puts format("Seeded %<count>d employees in %<secs>.2fs", count: count, secs: elapsed)
end
