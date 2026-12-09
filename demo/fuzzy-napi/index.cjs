// Loads the native module built by `oxidise build`.
const native = require('./fuzzy_rs.node')
module.exports = native
