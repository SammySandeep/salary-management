# Serves the single-page app's entry point for client-side routes.
class FrontendController < ApplicationController
  def index
    index_html = Rails.public_path.join("index.html")
    return head :not_found unless index_html.exist?

    send_file index_html, type: "text/html", disposition: "inline"
  end
end
