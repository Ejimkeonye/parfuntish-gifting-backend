function validateBody(requiredFields = []) {
  return (req, res, next) => {
    const missing = requiredFields.filter((field) => {
      const val = req.body?.[field];
      return val === undefined || val === null || String(val).trim() === '';
    });

    if (missing.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: missing.map((field) => ({ field, issue: `${field} is required` })),
      });
    }
    next();
  };
}

module.exports = { validateBody };