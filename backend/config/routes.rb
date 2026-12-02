Rails.application.routes.draw do
  get "up" => "rails/health#show", as: :rails_health_check

  namespace :api do
    resources :employees, only: %i[index show create update destroy]
    resource :insights, only: :show
    resource :reference_data, only: :show
  end

  # The React app handles every other browser route (e.g. /employees/42).
  root "frontend#index"
  get "*path", to: "frontend#index",
               constraints: ->(request) { request.format.html? && !request.path.start_with?("/api/") }
end
