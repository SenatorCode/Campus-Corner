function getDashboard(req, res) {
  res.render("dashboard", {
    title: "Campus Corner | Dashboard",
  });
}

module.exports = {
  getDashboard,
};