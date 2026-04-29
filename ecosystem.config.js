module.exports = {
  apps : [{
    name: "pool-cleaner",
    script: "./index.js",
    env: {
      NODE_ENV: "production",
    }
  }]
}
