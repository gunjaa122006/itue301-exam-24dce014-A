const ALLOWED_SERVICES = ['standard', 'express'];

const validateParcel = (req, res, next) => {
  const { destinationCity, weightKg, serviceType } = req.body;

  if (typeof destinationCity !== 'string' || destinationCity.trim().length === 0) {
    return res.status(400).json({
      success: false,
      message: 'destinationCity is required and must be a non-empty string.',
    });
  }

  const parsedWeight = Number(weightKg);
  if (weightKg === undefined || weightKg === null || weightKg === '' || Number.isNaN(parsedWeight) || !Number.isFinite(parsedWeight)) {
    return res.status(400).json({
      success: false,
      message: 'weightKg must be a valid number.',
    });
  }

  if (serviceType !== undefined && !ALLOWED_SERVICES.includes(serviceType)) {
    return res.status(400).json({
      success: false,
      message: `serviceType must be one of: ${ALLOWED_SERVICES.join(', ')}.`,
    });
  }

  req.body.destinationCity = destinationCity.trim();
  req.body.weightKg = parsedWeight;
  if (!req.body.serviceType) {
    req.body.serviceType = 'standard';
  }

  next();
};

module.exports = validateParcel;
