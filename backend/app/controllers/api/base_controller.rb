module Api
  class BaseController < ApplicationController
    rescue_from ActiveRecord::RecordNotFound do
      render json: { error: "Not found" }, status: :not_found
    end

    rescue_from ActionController::ParameterMissing, SalaryInsights::InvalidGrouping do |error|
      render json: { error: error.message }, status: :bad_request
    end
  end
end
