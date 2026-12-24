export function validateBody(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      const errors = {};
      for (const issue of result.error.issues) {
        const key = issue.path.join('.') || 'body';
        if (!errors[key]) errors[key] = [];
        errors[key].push(issue.message);
      }
      return res.status(400).json({
        success: false,
        message: Object.values(errors)[0]?.[0] || 'Invalid request data.',
        errors,
      });
    }
    req.body = result.data;
    return next();
  };
}
