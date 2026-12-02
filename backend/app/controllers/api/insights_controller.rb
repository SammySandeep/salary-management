module Api
  class InsightsController < BaseController
    def show
      render json: SalaryInsights.call(
        group_by: params.fetch(:group_by, "country"),
        filters: params.permit(:country, :department, :job_title)
      )
    end
  end
end
