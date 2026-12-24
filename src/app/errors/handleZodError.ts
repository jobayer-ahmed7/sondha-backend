import { ZodError } from 'zod';
import type { TErrorSources, TGenericErrorResponse } from '../interface/error';

const handleZodError = (err: ZodError): TGenericErrorResponse => {
  const errorSources: TErrorSources = err.issues.map((issue) => {
    const lastSegment = issue.path[issue.path.length - 1];
    const path = typeof lastSegment === 'number' ? lastSegment : String(lastSegment ?? '');
    return {
      path,
      message: issue.message,
    };
  });

  const statusCode = 400;

  return {
    statusCode,
    message: 'Validation Error',
    errorSources,
  };
};

export default handleZodError;
