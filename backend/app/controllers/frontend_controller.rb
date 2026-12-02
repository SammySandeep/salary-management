# Serves the React app's index.html for every browser route (e.g. /employees/42).
#
# index.html lives outside public/ so it is never served with the year-long
# cache headers used for hashed assets: a redeploy must reach users at once.
class FrontendController < ApplicationController
  INDEX_HTML = Rails.root.join("spa/index.html")

  def index
    return head :not_found unless INDEX_HTML.exist?

    response.headers["Cache-Control"] = "no-cache"
    send_file INDEX_HTML, type: "text/html", disposition: "inline"
  end
end
