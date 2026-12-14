
const rateLimit = require("express-rate-limit");

const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    message: {
        message: "Too many login attempts. Please try again in 15 minutes.",
    },
    standardHeaders: "draft-8",
    legacyHeaders: false,
});

const signupLimiter = rateLimit({
    windowMs: 60 * 60 * 1000,
    limit: 5,
    message: {
        message: "Too many signup attempts. Please try again in an hour.",
    },
    standardHeaders: "draft-8",
    legacyHeaders: false,
});

module.exports = {
    loginLimiter,
    signupLimiter,
};
