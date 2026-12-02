Rails.application.routes.draw do
  get "up" => "rails/health#show", as: :rails_health_check

  namespace :api do
    resources :employees, only: %i[index show create update destroy]
    resource :insights, only: :show
    resource :reference_data, only: :show
  end

  # In production the React build is served from public/. Any other browser
  # route (e.g. /employees/42/edit) returns index.html so client routing works.
  get "*path", to: "frontend#index", constraints: ->(request) { !request.xhr? && request.format.html? }
end
