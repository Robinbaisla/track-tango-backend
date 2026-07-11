const sendResponse = ({
  res,
  statusCode = 200,
  success = true,
  message = 'Success',
  data = null,
  meta = null,
}) => {
  const response = {
    success,
    message,
  };

  if (data !== null) response.data = data;
  if (meta !== null) response.meta = meta;

  return res.status(statusCode).json(response);
};

const sendError = (
  res,
  statusCode = 500,
  message = 'Internal Server Error'
) => {
  return res.status(statusCode).json({
    success: false,
    message,
  });
};

module.exports = { sendResponse, sendError };
