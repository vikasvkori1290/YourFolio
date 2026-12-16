export const fail = (res, error) => res.status(400).json({ error });

export function errorHandler(error, request, response, next) {
  if (response.headersSent) return next(error);
  if (error.status === 413)
    return response.status(413).json({ error: 'File or portfolio too large.' });
  if (error.status === 400) return fail(response, 'Invalid request.');
  console.error(request.method, request.route?.path, error.name);
  return response
    .status(500)
    .json({ error: 'Could not complete request. Check the file or profile and try again.' });
}
