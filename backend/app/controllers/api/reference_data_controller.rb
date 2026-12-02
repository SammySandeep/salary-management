module Api
  # The fixed lists the UI needs for filters and forms, served from the same
  # source of truth the model validates against.
  class ReferenceDataController < BaseController
    def show
      render json: {
        countries: Country.all.map(&:to_h),
        departments: JobCatalog::TITLES_BY_DEPARTMENT.map { |name, titles| { name: name, job_titles: titles } },
        exchange_rates: {
          reporting_currency: ExchangeRates::REPORTING_CURRENCY,
          as_of: ExchangeRates::AS_OF,
          usd_per_unit: ExchangeRates::USD_PER_UNIT.transform_values { |rate| rate.to_s("F") }
        }
      }
    end
  end
end
